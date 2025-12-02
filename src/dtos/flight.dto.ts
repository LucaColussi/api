export class FlightSearch {
    source: string;
    destination: string;
    startDate: Date;
    endDate: Date;
    amount: number = 1;
    gap: number = 0;
    maxPrice?: number;
    sort: 'price' | 'time' | 'departure' | 'arrival';
    order: 'ASC' | 'DESC';
    limit: number = 20;
    skip: number = 0;

    constructor(o: {
        source: string,
        destination: string,
        startDate: Date,
        endDate: Date,
        amount?: number,
        gap?: number,
        maxPrice?: number,
        sort?: 'price' | 'time' | 'departure' | 'arrival',
        order?: 'ASC' | 'DESC',
        limit?: number,
        skip?: number,
    }) {
        this.source = o.source;
        this.destination = o.destination;
        this.startDate = o.startDate;
        this.endDate = o.endDate;
        this.amount = o.amount ?? 1;
        this.gap = o.gap ?? 0;
        this.maxPrice = o.maxPrice;
        this.sort = o.sort ?? 'price';
        this.order = o.order ?? 'ASC';
        this.limit = o.limit ?? 20;
        this.skip = o.skip ?? 0;
    }
}