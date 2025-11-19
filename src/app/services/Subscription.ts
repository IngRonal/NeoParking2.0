import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { SubscriptionI } from '../models/Subscription';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  private baseUrl = 'http://localhost:3000/api/subscriptions';
  private subscriptionsSubject = new BehaviorSubject<SubscriptionI[]>([]);
  public subscriptions$ = this.subscriptionsSubject.asObservable();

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

  /** 🔹 Obtener todas las suscripciones */
  getAllSubscriptions(): Observable<SubscriptionI[]> {
    return this.http.get<SubscriptionI[]>(this.baseUrl, { headers: this.getHeaders() });
  }

  /** 🔹 Obtener suscripción por ID */
  getSubscriptionById(id: number): Observable<SubscriptionI> {
    return this.http.get<SubscriptionI>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Crear nueva suscripción */
  createSubscription(subscription: SubscriptionI): Observable<SubscriptionI> {
    return this.http.post<SubscriptionI>(this.baseUrl, subscription, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar suscripción */
  updateSubscription(id: number, subscription: SubscriptionI): Observable<SubscriptionI> {
    return this.http.patch<SubscriptionI>(`${this.baseUrl}/${id}`, subscription, { headers: this.getHeaders() });
  }

  /** 🔹 Eliminar suscripción física */
  deleteSubscription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { headers: this.getHeaders() });
  }

  /** 🔹 Cancelar suscripción (lógica) */
  cancelSubscription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, { headers: this.getHeaders() });
  }

  /** 🔹 Actualizar estado local de suscripciones */
  updateLocalSubscriptions(subscriptions: SubscriptionI[]): void {
    this.subscriptionsSubject.next(subscriptions);
  }

  /** 🔹 Refrescar suscripciones desde el backend */
  refreshSubscriptions(): void {
    this.getAllSubscriptions().subscribe(subscriptions => {
      this.subscriptionsSubject.next(subscriptions);
    });
  }
}
