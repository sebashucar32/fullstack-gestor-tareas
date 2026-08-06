import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import {
  Task,
  CreateTaskPayload,
  UpdateTaskPayload,
  ApiError,
  ApiResponse,
} from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly baseUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  /** Obtiene todas las tareas */
  getTasks(): Observable<Task[]> {
    return this.http
      .get<ApiResponse<Task[]>>(this.baseUrl)
      .pipe(map(res => res.data), catchError(this.handleError));
  }

  /** Obtiene una tarea por ID */
  getTaskById(id: string): Observable<Task> {
    return this.http
      .get<ApiResponse<Task>>(`${this.baseUrl}/${id}`)
      .pipe(map(res => res.data), catchError(this.handleError));
  }

  /** Crea una nueva tarea */
  createTask(payload: CreateTaskPayload): Observable<Task> {
    return this.http
      .post<ApiResponse<Task>>(this.baseUrl, payload)
      .pipe(map(res => res.data), catchError(this.handleError));
  }

  /** Actualiza una tarea existente */
  updateTask(id: string, payload: UpdateTaskPayload): Observable<Task> {
    return this.http
      .put<ApiResponse<Task>>(`${this.baseUrl}/${id}`, payload)
      .pipe(map(res => res.data), catchError(this.handleError));
  }

  /** Elimina una tarea */
  deleteTask(id: string): Observable<{ message: string }> {
    return this.http
      .delete<ApiResponse<{ message: string }>>(`${this.baseUrl}/${id}`)
      .pipe(map(res => res.data), catchError(this.handleError));
  }

  /** Cambia el estado de una tarea al siguiente en la secuencia */
  advanceStatus(task: Task): Observable<Task> {
    const next =
      task.status === 'pending'
        ? 'in_progress'
        : task.status === 'in_progress'
        ? 'done'
        : 'done';
    return this.updateTask(task.id, { status: next });
  }

  // ─── Manejo centralizado de errores HTTP ────────────────────────────────

  private handleError = (error: HttpErrorResponse): Observable<never> => {
    let apiError: ApiError;

    // El backend devuelve { success: false, error: "mensaje exacto" }
    const backendMessage: string | undefined = error.error?.error;

    if (error.status === 0) {
      apiError = {
        message: 'No se pudo conectar con el servidor. Verifica que el backend esté activo.',
        statusCode: 0,
      };
    } else if (error.status === 400) {
      apiError = {
        message: backendMessage || 'Los datos enviados no son válidos.',
        statusCode: 400,
      };
    } else if (error.status === 404) {
      apiError = {
        message: backendMessage || 'El recurso solicitado no fue encontrado.',
        statusCode: 404,
      };
    } else if (error.status === 500) {
      apiError = {
        message: backendMessage || 'Error interno del servidor. Por favor intenta más tarde.',
        statusCode: 500,
      };
    } else if (error.status === 408 || (error.name as string) === 'TimeoutError') {
      apiError = {
        message: 'La solicitud tardó demasiado. Verifica tu conexión.',
        statusCode: 408,
      };
    } else {
      apiError = {
        message: backendMessage || 'Ocurrió un error inesperado.',
        statusCode: error.status,
      };
    }

    return throwError(() => apiError);
  }
}
