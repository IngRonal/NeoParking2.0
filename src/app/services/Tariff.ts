import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from './auth';
import { TariffI } from '../models/Tariff';

@Injectable({
  providedIn: 'root'
})
export class TariffService {
  private baseUrl = 'http://localhost:3000/api/tariffs';
  private tariffsSubject = new BehaviorSubject<TariffI[]>([]);
  public tariffs$ = this.tariffsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /** Obtener todos los tariffs */
 getAllTariffs(): Observable<{ tariffs: TariffI[] }> {
  return this.http.get<{ tariffs: TariffI[] }>(`${this.baseUrl}`, { headers: this.getHeaders() });
}


  /** Obtener un tariff por ID */
  getTariffById(id: number): Observable<TariffI> {
    return this.http.get<TariffI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Crear un nuevo tariff */
  createTariff(tariff: TariffI): Observable<TariffI> {
    return this.http.post<TariffI>(this.baseUrl, tariff, { headers: this.getHeaders() });
  }

  /** Actualizar un tariff existente */
  updateTariff(id: number, tariff: TariffI): Observable<TariffI> {
    return this.http.patch<TariffI>(`${this.baseUrl}/${id}`, tariff, { headers: this.getHeaders() });
  }

  /** Eliminar un tariff permanentemente */
  deleteTariff(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Eliminación lógica del tariff */
  deleteTariffLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** Actualizar el estado local de tariffs */
  updateLocalTariffs(tariffs: TariffI[]): void {
    this.tariffsSubject.next(tariffs);
  }

refreshTariffs(): void {
  this.getAllTariffs().subscribe(resp => {
    this.tariffsSubject.next(resp.tariffs); // Extraemos el array del objeto
  });
}

}
