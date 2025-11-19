import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { ClientI } from '../models/Client';
import { AuthService } from './auth';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private baseUrl = 'http://localhost:3000/api/clients';
  
  // BehaviorSubject para mantener clientes en memoria y permitir suscripción
  private clientsSubject = new BehaviorSubject<ClientI[]>([]);
  public clients$ = this.clientsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // Construye los headers con el token JWT
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  // ================== MÉTODOS CRUD ==================

 getAllClients(): Observable<ClientI[]> {
  return this.http.get<{ clients: ClientI[] }>(this.baseUrl, { headers: this.getHeaders() })
    .pipe(
      map(resp => resp.clients)
    );
}

  getClientById(id: number): Observable<ClientI> {
    return this.http.get<ClientI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  createClient(client: ClientI): Observable<ClientI> {
    return this.http.post<ClientI>(this.baseUrl, client, { headers: this.getHeaders() });
  }

  updateClient(id: number, client: ClientI): Observable<ClientI> {
    return this.http.patch<ClientI>(`${this.baseUrl}/${id}`, client, { headers: this.getHeaders() });
  }

  deleteClient(id: number): Observable<{ message: string }> {
  return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
}

  deleteClientLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  // ================== MÉTODOS PARA EL STATE LOCAL ==================

  // Actualiza la lista local de clientes
  updateLocalClients(clients: ClientI[]): void {
    this.clientsSubject.next(clients);
  }

  // Refresca la lista desde el backend
  refreshClients(): void {
    this.getAllClients().subscribe(clients => {
      this.clientsSubject.next(clients);
    });
  }
}
