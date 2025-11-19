import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { AbonoI } from '../models/deposit';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class DepositService {
  private baseUrl = 'http://localhost:3000/api/abonos';

  private abonosSubject = new BehaviorSubject<AbonoI[]>([]);
  public abonos$ = this.abonosSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /** Crear headers con token */
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /** Obtener todos los abonos */
  getAllAbonos(): Observable<{ abonos: AbonoI[] }> {
    return this.http.get<{ abonos: AbonoI[] }>(this.baseUrl, { headers: this.getHeaders() });
  }

  /** Obtener abono por id */
  getAbonoById(id: number): Observable<AbonoI> {
    return this.http.get<AbonoI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Crear abono */
  createAbono(abono: AbonoI): Observable<AbonoI> {
    return this.http.post<AbonoI>(this.baseUrl, abono, { headers: this.getHeaders() });
  }

  /** Actualizar abono */
  updateAbono(id: number, abono: AbonoI): Observable<AbonoI> {
    return this.http.patch<AbonoI>(`${this.baseUrl}/${id}`, abono, { headers: this.getHeaders() });
  }

  /** Eliminar abono */
  deleteAbono(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Cancelación lógica */
  cancelAbono(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** Actualizar el estado local de abonos */
  updateLocalAbonos(abonos: AbonoI[]): void {
    this.abonosSubject.next(abonos);
  }

  /** Refrescar abonos desde el backend */
  refreshAbonos(): void {
    this.getAllAbonos().subscribe(response => {
      this.abonosSubject.next(response.abonos);
    });
  }
}
