import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { PaymentI } from '../models/payments';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = 'http://localhost:3000/api/payments';

  private paymentsSubject = new BehaviorSubject<PaymentI[]>([]);
  public payments$ = this.paymentsSubject.asObservable();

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

  // =============================
  // ✔ GET ALL PAYMENTS
  // =============================
getAllPayments(): Observable<PaymentI[]> {
  return this.http.get<PaymentI[]>(this.baseUrl, {
    headers: this.getHeaders()
  });
}



  // =============================
  // ✔ GET PAYMENT BY ID
  // =============================
  getPaymentById(id: number): Observable<PaymentI> {
    return this.http.get<PaymentI>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  // =============================
  // ✔ CREATE PAYMENT
  // =============================
  createPayment(payment: PaymentI): Observable<PaymentI> {
    return this.http.post<PaymentI>(this.baseUrl, payment, {
      headers: this.getHeaders()
    });
  }

  // =============================
  // ✔ UPDATE PAYMENT
  // =============================
  updatePayment(id: number, payment: PaymentI): Observable<PaymentI> {
    return this.http.patch<PaymentI>(`${this.baseUrl}/${id}`, payment, {
      headers: this.getHeaders()
    });
  }

  // =============================
  // ✔ DELETE PAYMENT (FÍSICO)
  // =============================
  deletePayment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  // =============================
  // ✔ DELETE LÓGICO
  // =============================
  deletePaymentLogic(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/logic`, {
      headers: this.getHeaders()
    });
  }

  // =====================================================
  // ✔ Actualizar BehaviorSubject local
  // =====================================================
  updateLocalPayments(payments: PaymentI[]): void {
    this.paymentsSubject.next(payments);
  }

  // =====================================================
  // ✔ Recargar pagos desde el backend
  // =====================================================
  refreshPayments(): void {
    this.getAllPayments().subscribe(payments => {
      this.paymentsSubject.next(payments);
    });
  }
}
