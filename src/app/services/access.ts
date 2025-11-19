import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { AccessI } from '../models/access';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class AccessService {
  private baseUrl = 'http://localhost:3000/api/access';
  private accessesSubject = new BehaviorSubject<AccessI[]>([]);
  public accesses$ = this.accessesSubject.asObservable();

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

  // 🔹 Obtener todos los accesos
  // 🔹 Obtener todos los accesos
getAllAccesses(): Observable<{ accesses: AccessI[] }> {
  return this.http.get<{ accesses: AccessI[] }>(this.baseUrl, {
    headers: this.getHeaders()
  });
}
  // 🔹 Obtener acceso por ID
  getAccessById(id: number): Observable<AccessI> {
    return this.http.get<AccessI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // 🔹 Crear un nuevo acceso
  createAccess(access: AccessI): Observable<AccessI> {
    return this.http.post<AccessI>(this.baseUrl, access, { headers: this.getHeaders() });
  }

  // 🔹 Actualizar un acceso existente
  updateAccess(id: number, access: AccessI): Observable<AccessI> {
    return this.http.patch<AccessI>(`${this.baseUrl}/${id}`, access, { headers: this.getHeaders() });
  }

  // 🔹 Eliminar acceso permanentemente
  deleteAccess(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // 🔹 Eliminación lógica
  deleteAccessLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  // 🔹 Actualizar estado local de accesos
  updateLocalAccesses(accesses: AccessI[]): void {
    this.accessesSubject.next(accesses);
  }

  // 🔹 Refrescar accesos desde backend
  refreshAccesses(): void {
    this.getAllAccesses().subscribe(accesses => {
      this.accessesSubject.next(accesses.accesses);
    });
  }
}
