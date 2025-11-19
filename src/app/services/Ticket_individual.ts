import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { TicketIndividualI } from '../models/Ticket_individual';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class TicketIndividualService {
  private baseUrl = 'http://localhost:3000/api/tickets/individual';
  private ticketsSubject = new BehaviorSubject<TicketIndividualI[]>([]);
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

  /** 🔹 Obtener todos los tickets */
 getAllTickets(): Observable<{ tickets: TicketIndividualI[] }> {
  return this.http.get<{ tickets: TicketIndividualI[] }>(this.baseUrl, { headers: this.getHeaders() });
}


  /** 🔹 Obtener un ticket por ID */
  getTicketById(id: number): Observable<TicketIndividualI> {
    return this.http.get<TicketIndividualI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Crear un ticket */
  createTicket(ticket: TicketIndividualI): Observable<TicketIndividualI> {
    return this.http.post<TicketIndividualI>(this.baseUrl, ticket, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar un ticket */
  updateTicket(id: number, ticket: TicketIndividualI): Observable<TicketIndividualI> {
    return this.http.patch<TicketIndividualI>(`${this.baseUrl}/${id}`, ticket, { headers: this.getHeaders() });
  }

  /** 🔹 Eliminar un ticket */
  deleteTicket(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Eliminar un ticket lógicamente (marcar como "salido") */
  markTicketAsLeft(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar tickets locales */
  updateLocalTickets(tickets: TicketIndividualI[]): void {
    this.ticketsSubject.next(tickets);
  }

  /** 🔹 Refrescar tickets desde el backend */
  refreshTickets(): void {
  this.getAllTickets().subscribe(response => {
    this.ticketsSubject.next(response.tickets);
  });
}

}
