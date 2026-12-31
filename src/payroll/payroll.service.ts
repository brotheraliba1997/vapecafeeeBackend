import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import {
  LoanDeduction,
  Payslip,
  PayslipDocument,
  PayslipStatus,
} from './schemas/payslip.schema';
import { UpdatePayslipDto } from './dto/payroll.dto';
import { EmployeesService, Scope } from '../employees/employees.service';
import { EmployeeDocument } from '../employees/schemas/employee.schema';
import { LeavesService } from '../leaves/leaves.service';
import { LoansService } from '../loans/loans.service';
import { AttendanceService } from '../attendance/attendance.service';
import { round2 } from '../common/build-line-items';
import { monthBounds } from '../common/dates';

interface ManualFields {
  allowance: number;
  bonus: number;
  otherDeduction: number;
}

@Injectable()
export class PayrollService {
  constructor(
    @InjectModel(Payslip.name) private readonly payslipModel: Model<Payslip>,
    private readonly employees: EmployeesService,
    private readonly leaves: LeavesService,
    private readonly loans: LoansService,
    private readonly attendance: AttendanceService,
  ) {}

  /**
   * Creates draft payslips for every active employee (in `branch`, or all)
   * who joined by the end of `month` and has no payslip for it yet.
   */
  async generate(month: string, branch?: string) {
    const { start, end } = monthBounds(month);
    const staff = await this.employees.findForPayroll(start, end, branch);
    const existing = await this.payslipModel
      .find({ month, employee: { $in: staff.map((e) => e._id) } })
      .select('employee')
      .exec();
    const done = new Set(existing.map((p) => String(p.employee)));

    let created = 0;
    for (const employee of staff) {
      if (done.has(employee.id)) continue;
      const figures = await this.calculate(employee, month, {
        allowance: 0,
        bonus: 0,
        otherDeduction: 0,
      });
      await this.payslipModel.create({
        employee: employee._id,
        branch: employee.branch,
        month,
        ...figures,
      });
      created++;
    }
    return {
      month,
      created,
      skipped: staff.length - created,
      payslips: await this.findAll({ month, branch }),
    };
  }

  /** GET /payroll?month=2026-12&status=draft&employee=<id>&branch=<id> */
  findAll(
    query: Scope & { month?: string; status?: string; employee?: string },
  ) {
    const filter: QueryFilter<Payslip> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.month) filter.month = query.month;
    if (query.status) filter.status = query.status as PayslipStatus;
    if (query.employee) filter.employee = query.employee;
    return this.payslipModel
      .find(filter)
      .populate('employee', 'name designation')
      .populate('branch', 'name code')
      .sort({ month: -1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope): Promise<PayslipDocument> {
    const p = await this.payslipModel.findById(id).exec();
    if (!p || (scope.branch && String(p.branch) !== scope.branch)) {
      throw new NotFoundException(`Payslip ${id} not found`);
    }
    return p;
  }

  async findOne(id: string, scope: Scope): Promise<PayslipDocument> {
    const p = await this.getOwned(id, scope);
    await p.populate([
      { path: 'employee', select: 'name designation cnic phone' },
      { path: 'branch', select: 'name code' },
    ]);
    return p;
  }

  /** Edit allowance/bonus/deduction on a draft and recalculate it. */
  async update(id: string, dto: UpdatePayslipDto, scope: Scope) {
    const p = await this.getDraft(id, scope);
    await this.recalculate(p, {
      allowance: dto.allowance ?? p.allowance,
      bonus: dto.bonus ?? p.bonus,
      otherDeduction: dto.otherDeduction ?? p.otherDeduction,
    });
    if (dto.note !== undefined) p.note = dto.note;
    await p.save();
    return this.findOne(id, scope);
  }

  /** Re-reads salary, leaves and loans for a draft (e.g. after a leave was approved). */
  async refresh(id: string, scope: Scope) {
    const p = await this.getDraft(id, scope);
    await this.recalculate(p, p);
    await p.save();
    return this.findOne(id, scope);
  }

  /**
   * Marks a draft paid: recalculates with current data, then records each
   * loan/advance deduction as a repayment on that loan.
   */
  async pay(id: string, scope: Scope) {
    const p = await this.getDraft(id, scope);
    await this.recalculate(p, p);

    const applied: LoanDeduction[] = [];
    for (const d of p.loanDeductions) {
      const amount = await this.loans.deductFromPayroll(
        d.loan,
        d.amount,
        p._id,
      );
      if (amount > 0) applied.push({ ...d, amount });
    }
    // Should match, but stay exact if a loan changed in between.
    const loanTotal = round2(applied.reduce((s, d) => s + d.amount, 0));
    p.netSalary = round2(p.netSalary + p.loanDeductionTotal - loanTotal);
    p.loanDeductions = applied;
    p.loanDeductionTotal = loanTotal;
    p.status = PayslipStatus.Paid;
    p.paidAt = new Date();
    await p.save();
    return this.findOne(id, scope);
  }

  /** Undoes "paid": loan repayments from this slip are reversed. */
  async revert(id: string, scope: Scope) {
    const p = await this.getOwned(id, scope);
    if (p.status !== PayslipStatus.Paid) {
      throw new BadRequestException('Only a paid payslip can be reverted');
    }
    for (const d of p.loanDeductions) {
      await this.loans.reversePayrollDeduction(d.loan, p._id);
    }
    p.status = PayslipStatus.Draft;
    p.paidAt = undefined;
    await p.save();
    return this.findOne(id, scope);
  }

  async remove(id: string, scope: Scope): Promise<void> {
    const p = await this.getDraft(id, scope);
    await p.deleteOne();
  }

  private async getDraft(id: string, scope: Scope) {
    const p = await this.getOwned(id, scope);
    if (p.status !== PayslipStatus.Draft) {
      throw new BadRequestException(
        'This payslip is already paid; revert it first to change it',
      );
    }
    return p;
  }

  private async recalculate(p: PayslipDocument, manual: ManualFields) {
    const employee = await this.employees.getOwned(String(p.employee), {});
    p.set(await this.calculate(employee, p.month, manual));
  }

  /**
   * net = basic + allowance + bonus - unpaid leave - attendance (absent,
   * half day, lates) - days after leaving - other deduction - loans.
   * Loan/advance deductions (advances first) only take what is left, so the
   * net salary never goes below zero.
   */
  private async calculate(
    employee: EmployeeDocument,
    month: string,
    manual: ManualFields,
  ) {
    const { end } = monthBounds(month);
    const daysInMonth = end.getUTCDate();
    const basicSalary = employee.monthlySalary;
    const dailyRate = basicSalary / daysInMonth;
    const grossSalary = round2(basicSalary + manual.allowance + manual.bonus);
    // Day-based cuts together never exceed the basic salary.
    let basicLeft = basicSalary;
    const cut = (days: number) => {
      const amount = round2(Math.min(basicLeft, dailyRate * days));
      basicLeft = round2(basicLeft - amount);
      return amount;
    };

    const unpaidLeaveDays = await this.leaves.unpaidDaysInMonth(
      employee._id,
      month,
    );
    const leaveDeduction = cut(unpaidLeaveDays);

    const att = await this.attendance.monthTotals(employee._id, month);
    const absentDays = att?.absentDays ?? 0;
    const halfDays = att?.halfDays ?? 0;
    const lateDeductionDays = att?.lateDeductionDays ?? 0;
    const attendanceDeduction = cut(
      absentDays + halfDays / 2 + lateDeductionDays,
    );

    // Last salary of someone who left this month: pay up to leftDate.
    const daysNotEmployed =
      employee.leftDate && employee.leftDate < end
        ? Math.round((end.getTime() - employee.leftDate.getTime()) / 86400000)
        : 0;
    const notEmployedDeduction = cut(daysNotEmployed);

    let available = Math.max(
      0,
      round2(
        grossSalary -
          leaveDeduction -
          attendanceDeduction -
          notEmployedDeduction -
          manual.otherDeduction,
      ),
    );
    const loanDeductions: LoanDeduction[] = [];
    for (const loan of await this.loans.findActiveForEmployee(employee._id)) {
      const due = Math.min(
        loan.installmentAmount,
        round2(loan.amount - loan.repaid),
      );
      const take = round2(Math.min(due, available));
      if (take <= 0) continue;
      loanDeductions.push({
        loan: loan._id,
        loanNo: loan.loanNo,
        type: loan.type,
        amount: take,
      });
      available = round2(available - take);
    }

    return {
      basicSalary,
      allowance: manual.allowance,
      bonus: manual.bonus,
      grossSalary,
      unpaidLeaveDays,
      leaveDeduction,
      absentDays,
      halfDays,
      lateCount: att?.lateCount ?? 0,
      lateDeductionDays,
      attendanceDeduction,
      daysNotEmployed,
      notEmployedDeduction,
      otherDeduction: manual.otherDeduction,
      loanDeductions,
      loanDeductionTotal: round2(
        loanDeductions.reduce((s, d) => s + d.amount, 0),
      ),
      netSalary: available,
    };
  }
}
