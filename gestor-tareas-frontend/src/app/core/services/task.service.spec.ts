import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { TaskService } from './task.service';
import { Task, ApiError } from '../models/task.model';
import { environment } from '../../../environments/environment';

const BASE_URL = `${environment.apiUrl}/tasks`;

const SAMPLE_TASK: Task = {
  id: 'uuid-1',
  title: 'Tarea de prueba',
  description: 'Descripción',
  status: 'pending',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // verifica que no queden peticiones pendientes
  });

  // ── getTasks ────────────────────────────────────────────────────────────

  describe('getTasks', () => {
    it('realiza GET /tasks y retorna el array de tareas', () => {
      let result: Task[] | undefined;

      service.getTasks().subscribe((tasks) => (result = tasks));

      const req = httpMock.expectOne(BASE_URL);
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, data: [SAMPLE_TASK], count: 1 });

      expect(result).toEqual([SAMPLE_TASK]);
    });

    it('propaga ApiError con statusCode 404 cuando el servidor responde 404', () => {
      let error: ApiError | undefined;

      service.getTasks().subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(BASE_URL);
      req.flush(
        { success: false, error: 'Recurso no encontrado.' },
        { status: 404, statusText: 'Not Found' }
      );

      expect(error).toBeDefined();
      expect(error!.statusCode).toBe(404);
      expect(error!.message).toBe('Recurso no encontrado.');
    });
  });

  // ── getTaskById ─────────────────────────────────────────────────────────

  describe('getTaskById', () => {
    it('realiza GET /tasks/:id y retorna la tarea', () => {
      let result: Task | undefined;

      service.getTaskById('uuid-1').subscribe((t) => (result = t));

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, data: SAMPLE_TASK });

      expect(result).toEqual(SAMPLE_TASK);
    });

    it('propaga ApiError con statusCode 404 si la tarea no existe', () => {
      let error: ApiError | undefined;

      service.getTaskById('no-existe').subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(`${BASE_URL}/no-existe`);
      req.flush(
        { success: false, error: 'Tarea no encontrada.' },
        { status: 404, statusText: 'Not Found' }
      );

      expect(error!.statusCode).toBe(404);
      expect(error!.message).toBe('Tarea no encontrada.');
    });
  });

  // ── createTask ──────────────────────────────────────────────────────────

  describe('createTask', () => {
    it('realiza POST /tasks y retorna la tarea creada', () => {
      const payload = { title: 'Nueva', description: '', status: 'pending' as const };
      let result: Task | undefined;

      service.createTask(payload).subscribe((t) => (result = t));

      const req = httpMock.expectOne(BASE_URL);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush({ success: true, data: SAMPLE_TASK });

      expect(result).toEqual(SAMPLE_TASK);
    });

    it('propaga ApiError con statusCode 400 para payload inválido', () => {
      let error: ApiError | undefined;
      const payload = { title: '', description: '', status: 'pending' as const };

      service.createTask(payload).subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(BASE_URL);
      req.flush(
        { success: false, error: 'El campo "title" es obligatorio.' },
        { status: 400, statusText: 'Bad Request' }
      );

      expect(error!.statusCode).toBe(400);
      expect(error!.message).toContain('title');
    });
  });

  // ── updateTask ──────────────────────────────────────────────────────────

  describe('updateTask', () => {
    it('realiza PUT /tasks/:id y retorna la tarea actualizada', () => {
      const payload = { title: 'Actualizada' };
      const updated = { ...SAMPLE_TASK, title: 'Actualizada' };
      let result: Task | undefined;

      service.updateTask('uuid-1', payload).subscribe((t) => (result = t));

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.method).toBe('PUT');
      req.flush({ success: true, data: updated });

      expect(result!.title).toBe('Actualizada');
    });
  });

  // ── deleteTask ──────────────────────────────────────────────────────────

  describe('deleteTask', () => {
    it('realiza DELETE /tasks/:id y retorna el mensaje de confirmación', () => {
      let result: { message: string } | undefined;

      service.deleteTask('uuid-1').subscribe((r) => (result = r));

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ success: true, data: { message: 'Tarea eliminada correctamente.' } });

      expect(result!.message).toBe('Tarea eliminada correctamente.');
    });

    it('propaga ApiError con statusCode 404 si la tarea no existe', () => {
      let error: ApiError | undefined;

      service.deleteTask('no-existe').subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(`${BASE_URL}/no-existe`);
      req.flush(
        { success: false, error: 'Tarea no encontrada.' },
        { status: 404, statusText: 'Not Found' }
      );

      expect(error!.statusCode).toBe(404);
    });
  });

  // ── advanceStatus ───────────────────────────────────────────────────────

  describe('advanceStatus', () => {
    it('avanza de pending a in_progress', () => {
      const task: Task = { ...SAMPLE_TASK, status: 'pending' };
      const updated: Task = { ...task, status: 'in_progress' };
      let result: Task | undefined;

      service.advanceStatus(task).subscribe((t) => (result = t));

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.body).toEqual({ status: 'in_progress' });
      req.flush({ success: true, data: updated });

      expect(result!.status).toBe('in_progress');
    });

    it('avanza de in_progress a done', () => {
      const task: Task = { ...SAMPLE_TASK, status: 'in_progress' };
      const updated: Task = { ...task, status: 'done' };
      let result: Task | undefined;

      service.advanceStatus(task).subscribe((t) => (result = t));

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.body).toEqual({ status: 'done' });
      req.flush({ success: true, data: updated });

      expect(result!.status).toBe('done');
    });

    it('no avanza más allá de done (envía done de nuevo)', () => {
      const task: Task = { ...SAMPLE_TASK, status: 'done' };
      service.advanceStatus(task).subscribe();

      const req = httpMock.expectOne(`${BASE_URL}/uuid-1`);
      expect(req.request.body).toEqual({ status: 'done' });
      req.flush({ success: true, data: task });
    });
  });

  // ── handleError ─────────────────────────────────────────────────────────

  describe('handleError (casos límite)', () => {
    it('produce mensaje de sin conexión cuando status es 0', () => {
      let error: ApiError | undefined;

      service.getTasks().subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(BASE_URL);
      req.error(new ProgressEvent('error'), { status: 0 });

      expect(error!.statusCode).toBe(0);
      expect(error!.message).toContain('conectar');
    });

    it('produce mensaje genérico para status 500', () => {
      let error: ApiError | undefined;

      service.getTasks().subscribe({ error: (e: ApiError) => (error = e) });

      const req = httpMock.expectOne(BASE_URL);
      req.flush({}, { status: 500, statusText: 'Server Error' });

      expect(error!.statusCode).toBe(500);
      expect(error!.message).toContain('interno');
    });
  });
});
