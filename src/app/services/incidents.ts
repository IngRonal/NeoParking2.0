import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth';
import { IncidentI } from '../models/incidents';

@Injectable({
  providedIn: 'root'
})
export class IncidentService {

  private baseUrl = 'http://localhost:3000/api/incidents';

  private incidentsSubject = new BehaviorSubject<IncidentI[]>([]);
  public incidents$ = this.incidentsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // ==============================
  //  HEADERS CON TOKEN
  // ==============================
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.authService.getToken();

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  // ==============================
  //  GET ALL
  // ==============================
  getAllIncidents(): Observable<IncidentI[]> {
    return this.http.get<IncidentI[]>(this.baseUrl, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  GET BY ID
  // ==============================
  getIncidentById(id: number): Observable<IncidentI> {
    return this.http.get<IncidentI>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  CREATE
  // ==============================
  createIncident(incident: IncidentI): Observable<IncidentI> {
    return this.http.post<IncidentI>(this.baseUrl, incident, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  UPDATE
  // ==============================
  updateIncident(id: number, incident: IncidentI): Observable<IncidentI> {
    return this.http.patch<IncidentI>(`${this.baseUrl}/${id}`, incident, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  DELETE FÍSICO
  // ==============================
  deleteIncident(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  DELETE LÓGICO (/logic)
  // ==============================
  deleteIncidentLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, {
      headers: this.getHeaders()
    });
  }

  // ==============================
  //  ACTUALIZA EN MEMORIA LOCAL
  // ==============================
  updateLocalIncidents(incidents: IncidentI[]): void {
    this.incidentsSubject.next(incidents);
  }

  refreshIncidents(): void {
    this.getAllIncidents().subscribe(incidents => {
      this.incidentsSubject.next(incidents);
    });
  }
}
