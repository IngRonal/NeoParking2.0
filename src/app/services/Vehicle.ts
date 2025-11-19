import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { VehicleI } from '../models/Vehicle';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private baseUrl = 'http://localhost:3000/api/vehicles';
  private vehiclesSubject = new BehaviorSubject<VehicleI[]>([]);
  public vehicles$ = this.vehiclesSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /** 🔹 Construir headers con token */
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /** 🔹 Obtener todos los vehículos */
  getAllVehicles(): Observable<{ vehicles: VehicleI[] }> {
  return this.http.get<{ vehicles: VehicleI[] }>(this.baseUrl, { headers: this.getHeaders() });
}

  /** 🔹 Obtener vehículo por ID */
  getVehicleById(id: number): Observable<VehicleI> {
    return this.http.get<VehicleI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Crear vehículo */
  createVehicle(vehicle: VehicleI): Observable<VehicleI> {
    return this.http.post<VehicleI>(this.baseUrl, vehicle, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar vehículo */
  updateVehicle(id: number, vehicle: VehicleI): Observable<VehicleI> {
    return this.http.patch<VehicleI>(`${this.baseUrl}/${id}`, vehicle, { headers: this.getHeaders() });
  }

  /** 🔹 Eliminar vehículo físico */
  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Eliminar vehículo lógico */
  deleteVehicleLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar estado local de vehículos */
  updateLocalVehicles(vehicles: VehicleI[]): void {
    this.vehiclesSubject.next(vehicles);
  }

  /** 🔹 Refrescar la lista de vehículos desde el backend */
 refreshVehicles(): void {
  this.getAllVehicles().subscribe(response => {
    this.vehiclesSubject.next(response.vehicles);
  });
}


  /** 🔹 Obtener vehículos por cliente */
  getVehiclesByClient(clientName: string): Observable<VehicleI[]> {
    return this.http.get<VehicleI[]>(`${this.baseUrl}/by-client/${clientName}`, { headers: this.getHeaders() });
  }
}
