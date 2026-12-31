export declare const PKT_OFFSET_MIN = 300;
export declare const toMinutes: (hhmm: string) => number;
export declare function pktDate(d: Date): string;
export declare const todayPkt: () => string;
export declare function pktInstant(date: string, minutes: number): Date;
export declare const weekday: (date: string) => number;
export declare function addDays(date: string, n: number): string;
export declare function eachDay(from: string, to: string): string[];
export declare function monthDays(month: string): {
    from: string;
    to: string;
};
export declare const minutesBetween: (a: Date, b: Date) => number;
