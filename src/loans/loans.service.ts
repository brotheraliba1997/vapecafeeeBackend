import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  Loan,
  LoanDocument,
  LoanStatus,
  LoanType,
} from './schemas/loan.schema';
import { CreateLoanDto, RepaymentDto } from './dto/loan.dto';
import { EmployeesService, Scope } from '../employees/employees.service';
import { CounterService } from '../common/counter.service';
import { round2 } from '../common/build-line-items';

@Injectable()
export class LoansService {
  constructor(
    @InjectModel(Loan.name) private readonly loanModel: Model<Loan>,
    private readonly employees: EmployeesService,
    private readonly counter: CounterService,
  ) {}

  async create(dto: CreateLoanDto, scope: Scope, userId: string) {
    const employee = await this.employees.getOwned(dto.employee, scope);
    if (!employee.isActive) {
      throw new BadRequestException('Employee is inactive');
    }
    let installmentAmount = dto.amount;
    if (dto.type === LoanType.Loan) {
      if (!dto.installmentAmount) {
        throw new BadRequestException(
          '"installmentAmount" (monthly deduction) is required for a loan',
        );
      }
      if (dto.installmentAmount > dto.amount) {
        throw new BadRequestException(
          'Installment cannot exceed the loan amount',
        );
      }
      installmentAmount = dto.installmentAmount;
    }
    const prefix = dto.type === LoanType.Loan ? 'LON' : 'ADV';
    const loan = await this.loanModel.create({
      ...dto,
      installmentAmount,
      loanNo: await this.counter.next(prefix),
      branch: employee.branch,
      createdBy: userId,
    });
    return this.findOne(loan.id, scope);
  }

  /** GET /loans?type=advance&status=active&employee=<id> */
  findAll(
    query: Scope & { type?: string; status?: string; employee?: string },
  ) {
    const filter: QueryFilter<Loan> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.type) filter.type = query.type as LoanType;
    if (query.status) filter.status = query.status as LoanStatus;
    if (query.employee) filter.employee = query.employee;
    return this.loanModel
      .find(filter)
      .select('-repayments')
      .populate('employee', 'name designation')
      .populate('branch', 'name code')
      .sort({ date: -1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope): Promise<LoanDocument> {
    const loan = await this.loanModel.findById(id).exec();
    if (!loan || (scope.branch && String(loan.branch) !== scope.branch)) {
      throw new NotFoundException(`Loan ${id} not found`);
    }
    return loan;
  }

  async findOne(id: string, scope: Scope): Promise<LoanDocument> {
    const loan = await this.getOwned(id, scope);
    await loan.populate([
      { path: 'employee', select: 'name designation' },
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
    return loan;
  }

  /** Cash repayment recorded by hand. */
  async addManualRepayment(id: string, dto: RepaymentDto, scope: Scope) {
    const loan = await this.getOwned(id, scope);
    await this.applyRepayment(loan, {
      amount: dto.amount,
      date: dto.date ? new Date(dto.date) : new Date(),
      source: 'manual',
      note: dto.note,
    });
    return this.findOne(id, scope);
  }

  /** Deletes a loan only if nothing has been repaid yet (entered by mistake). */
  async remove(id: string, scope: Scope): Promise<void> {
    const loan = await this.getOwned(id, scope);
    if (loan.repayments.length) {
      throw new BadRequestException(
        'This loan already has repayments and cannot be deleted',
      );
    }
    await loan.deleteOne();
  }

  // ---------- Used by payroll ----------

  /** Active loans/advances of an employee, advances first then oldest first. */
  findActiveForEmployee(employee: Types.ObjectId) {
    return this.loanModel
      .find({ employee, status: LoanStatus.Active })
      .sort({ type: 1, date: 1 }) // 'advance' < 'loan'
      .exec();
  }

  /** Records a payroll deduction; caps at what is still owed. Returns amount applied. */
  async deductFromPayroll(
    loanId: Types.ObjectId,
    amount: number,
    payslip: Types.ObjectId,
  ): Promise<number> {
    const loan = await this.loanModel.findById(loanId).exec();
    if (!loan || loan.status !== LoanStatus.Active) return 0;
    const applied = Math.min(amount, round2(loan.amount - loan.repaid));
    if (applied <= 0) return 0;
    await this.applyRepayment(loan, {
      amount: applied,
      date: new Date(),
      source: 'payroll',
      payslip,
    });
    return applied;
  }

  /** Reverses a payroll deduction (when a paid payslip is reverted). */
  async reversePayrollDeduction(
    loanId: Types.ObjectId,
    payslip: Types.ObjectId,
  ) {
    const loan = await this.loanModel.findById(loanId).exec();
    if (!loan) return;
    const removed = loan.repayments.filter((r) => r.payslip?.equals(payslip));
    if (!removed.length) return;
    loan.repayments = loan.repayments.filter(
      (r) => !r.payslip?.equals(payslip),
    );
    loan.repaid = round2(
      loan.repaid - removed.reduce((s, r) => s + r.amount, 0),
    );
    loan.status = LoanStatus.Active;
    await loan.save();
  }

  private async applyRepayment(
    loan: LoanDocument,
    r: {
      amount: number;
      date: Date;
      source: 'payroll' | 'manual';
      payslip?: Types.ObjectId;
      note?: string;
    },
  ) {
    if (loan.status === LoanStatus.Closed) {
      throw new BadRequestException('This loan is already fully repaid');
    }
    const remaining = round2(loan.amount - loan.repaid);
    if (r.amount > remaining) {
      throw new BadRequestException(
        `Repayment exceeds the remaining balance (${remaining})`,
      );
    }
    loan.repayments.push(r);
    loan.repaid = round2(loan.repaid + r.amount);
    if (loan.repaid >= loan.amount) loan.status = LoanStatus.Closed;
    await loan.save();
  }
}
