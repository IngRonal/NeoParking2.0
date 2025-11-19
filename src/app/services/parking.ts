import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { ParkingLotI } from '../models/parking';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class ParkingLotService {
  private baseUrl = 'http://localhost:3000/api/parking-lots';
  private parkingLotsSubject = new BehaviorSubject<ParkingLotI[]>([]);
  public parkingLots$ = this.parkingLotsSubject.asObservable();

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

  /** Obtener todos los parking lots */
  getAllParkingLots(): Observable<{ parkingLots: ParkingLotI[] }> {
    return this.http.get<{ parkingLots: ParkingLotI[] }>(this.baseUrl, { headers: this.getHeaders() });
  }

  /** Obtener un parking lot por ID */
  getParkingLotById(id: number): Observable<ParkingLotI> {
    return this.http.get<ParkingLotI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Crear un parking lot */
  createParkingLot(parkingLot: ParkingLotI): Observable<ParkingLotI> {
    return this.http.post<ParkingLotI>(this.baseUrl, parkingLot, { headers: this.getHeaders() });
  }

  /** Actualizar un parking lot */
  updateParkingLot(id: number, parkingLot: ParkingLotI): Observable<ParkingLotI> {
    return this.http.patch<ParkingLotI>(`${this.baseUrl}/${id}`, parkingLot, { headers: this.getHeaders() });
  }

  /** Eliminar un parking lot (físico) */
  deleteParkingLot(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** Eliminar un parking lot lógicamente */
  deleteParkingLotLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** Actualizar el estado local de los parking lots */
  updateLocalParkingLots(parkingLots: ParkingLotI[]): void {
    this.parkingLotsSubject.next(parkingLots);
  }

  /** Refrescar la lista local desde la API */
  refreshParkingLots(): void {
    this.getAllParkingLots().subscribe(response => {
      this.parkingLotsSubject.next(response.parkingLots);
    });
  }
}
