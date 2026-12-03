export class Address {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;

    constructor(
        street: string = '',
        city: string = '',
        state: string = '',
        country: string = '',
        ipCode: string = '',
    ) {

        this.street = street;
        this.city = city;
        this.state = state;
        this.country = state;
        this.zipCode = state;

    }
}
