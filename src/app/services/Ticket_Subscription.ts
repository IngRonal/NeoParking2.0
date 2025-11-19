import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { TicketSubscriptionI, TicketSubscriptionResponseI } from '../models/Tickent_Subscription';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class TicketSubscriptionService {
  private baseUrl = 'http://localhost:3000/api/tickets/subscription';
  private ticketsSubject = new BehaviorSubject<TicketSubscriptionResponseI[]>([]);
  public tickets$ = this.ticketsSubject.asObservable();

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

  // Obtener todos los tickets de suscripción
  getAllTickets(): Observable<{ tickets: TicketSubscriptionI[] }> {
  return this.http.get<{ tickets: TicketSubscriptionI[] }>(this.baseUrl, { headers: this.getHeaders() })
    .pipe(
      tap(resp => this.ticketsSubject.next(resp.tickets))
    );
}

  // Obtener ticket por ID
  getTicketById(id: number): Observable<TicketSubscriptionResponseI> {
    return this.http.get<TicketSubscriptionResponseI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Crear un nuevo ticket
  createTicket(ticket: TicketSubscriptionI): Observable<TicketSubscriptionResponseI> {
    return this.http.post<TicketSubscriptionResponseI>(this.baseUrl, ticket, { headers: this.getHeaders() });
  }

  // Actualizar un ticket existente
  updateTicket(id: number, ticket: Partial<TicketSubscriptionI>): Observable<TicketSubscriptionResponseI> {
    return this.http.patch<TicketSubscriptionResponseI>(`${this.baseUrl}/${id}`, ticket, { headers: this.getHeaders() });
  }

  // Eliminar un ticket permanentemente
  deleteTicket(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Marcar un ticket como salido (lógica)
  markTicketAsLeft(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  // Actualizar el estado local de tickets
  updateLocalTickets(tickets: TicketSubscriptionResponseI[]): void {
    this.ticketsSubject.next(tickets);
  }

  // Refrescar tickets desde backend
 refreshTickets(): void {
  this.getAllTickets().subscribe(response => {
    this.ticketsSubject.next(response.tickets || []);
  });
}

}
