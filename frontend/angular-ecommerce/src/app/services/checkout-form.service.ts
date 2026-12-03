
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Country } from '../common/country';
import { State } from '../common/state';

@Injectable({ providedIn: 'root' })
export class CheckoutFormService {
  private readonly baseUrl = 'http://localhost:8080/api';
  constructor(private http: HttpClient) {}

  getCountries(): Observable<Country[]> {
    return this.http.get<{ _embedded?: { countries: Country[] } }>(
      `${this.baseUrl}/countries`, { params: new HttpParams().set('size', '1000') }
    ).pipe(map(response => response._embedded?.countries ?? []));
  }

  getStates(countryCode: string): Observable<State[]> {
    return this.http.get<{ _embedded?: { states: State[] } }>(
      `${this.baseUrl}/states/search/findByCountryCode`,
      { params: new HttpParams().set('code', countryCode) }
    ).pipe(map(response => response._embedded?.states ?? []));
  }
}

// Country API response
interface GetResponseCountries {
    _embedded?: {
        countries: Country[];
    };
}

// State API response
interface GetResponseStates {

    _embedded?: {
        states: State[];
    };

}
