export declare function parseDay(value: string, name: string): Date;
export declare function daysInclusive(from: Date, to: Date): number;
export declare function monthBounds(month: string): {
    start: Date;
    end: Date;
};
export declare function overlapDays(from: Date, to: Date, start: Date, end: Date): number;
