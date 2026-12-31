import { Model } from 'mongoose';
export declare class Counter {
    _id: string;
    seq: number;
}
export declare class CounterService {
    private readonly counterModel;
    constructor(counterModel: Model<Counter>);
    next(prefix: string): Promise<string>;
}
export declare class CounterModule {
}
