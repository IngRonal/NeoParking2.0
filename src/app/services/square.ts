import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { SquareI } from '../models/square';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class SquareService {
  private baseUrl = 'http://localhost:3000/api/squares';
  private squaresSubject = new BehaviorSubject<SquareI[]>([]);
  public squares$ = this.squaresSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /** Generar headers con token de autorización */
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /** Obtener todas las plazas */
  getAllSquares(): Observable<{ squares: SquareI[] }> {
    return this.http.get<{ squares: SquareI[] }>(this.baseUrl, { headers: this.getHeaders() });
  }

  /** Obtener plaza por ID */
  getSquareById(id: number): Observable<{ square: SquareI }> {
    return this.http.get<{ square: SquareI }>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Crear plaza */
  createSquare(square: SquareI): Observable<SquareI> {
    return this.http.post<SquareI>(this.baseUrl, square, { headers: this.getHeaders() });
  }

  /** Actualizar plaza */
  updateSquare(id: number, square: SquareI): Observable<SquareI> {
    return this.http.patch<SquareI>(`${this.baseUrl}/${id}`, square, { headers: this.getHeaders() });
  }

  /** Eliminar plaza físicamente */
  deleteSquare(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Eliminar plaza lógicamente */
  deleteSquareLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** Actualizar el estado local de plazas */
  updateLocalSquares(squares: SquareI[]): void {
    this.squaresSubject.next(squares);
  }

  /** Refrescar la lista desde el backend */
  refreshSquares(): void {
    this.getAllSquares().subscribe(response => {
      this.squaresSubject.next(response.squares);
    });
  }
getSquaresByParkingLot(parkingLotName: string): Observable<SquareI[]> {
  return this.http.get<{ squares: SquareI[] }>(`${this.baseUrl}/by-parking-lot/${parkingLotName}`, { headers: this.getHeaders() })
    .pipe(
      map(({ squares }: { squares: SquareI[] }) => squares)
    );
}


}
