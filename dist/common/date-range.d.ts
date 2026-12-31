export declare function dateRangeFilter(query: {
    from?: string;
    to?: string;
}): {
    date?: undefined;
} | {
    date: {
        $gte?: Date;
        $lte?: Date;
    };
};
