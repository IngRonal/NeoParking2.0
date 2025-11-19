import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { LiquidationI } from '../models/liquidation';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class LiquidationService {

  private baseUrl = 'http://localhost:3000/api/liquidations';

  private liquidationsSubject = new BehaviorSubject<LiquidationI[]>([]);
  public liquidations$ = this.liquidationsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // -------------------------
  // AUTH HEADERS
  // -------------------------
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  // -------------------------
  // CRUD METHODS
  // -------------------------

  // GET ALL (backend returns { liquidations: [...] })
  getAllLiquidations(): Observable<{ liquidations: LiquidationI[] }> {
    return this.http.get<{ liquidations: LiquidationI[] }>(
      this.baseUrl,
      { headers: this.getHeaders() }
    );
  }

  // GET BY ID
  getLiquidationById(id: number): Observable<LiquidationI> {
    return this.http.get<LiquidationI>(
      `${this.baseUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // CREATE  (ENVÍA EXACTAMENTE LiquidationI)
  createLiquidation(data: LiquidationI): Observable<LiquidationI> {
    return this.http.post<LiquidationI>(
      this.baseUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  // UPDATE (ENVÍA EXACTAMENTE LiquidationI)
  updateLiquidation(id: number, data: LiquidationI): Observable<LiquidationI> {
    return this.http.patch<LiquidationI>(
      `${this.baseUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // DELETE FÍSICO
  deleteLiquidation(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // DELETE LOGICO
  deleteLiquidationLogic(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${id}/logic`,
      { headers: this.getHeaders() }
    );
  }

  // -------------------------
  // LOCAL STATE
  // -------------------------

  updateLocalLiquidations(liquidations: LiquidationI[]): void {
    this.liquidationsSubject.next(liquidations);
  }

  refreshLiquidations(): void {
    this.getAllLiquidations().subscribe(response => {
      this.liquidationsSubject.next(response.liquidations);
    });
  }
}
