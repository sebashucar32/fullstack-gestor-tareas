import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of, throwError } from 'rxjs';

import { TaskListPageComponent } from './task-list-page.component';
import { TaskService } from '../../../../core/services/task.service';
import { Task, ApiError } from '../../../../core/models/task.model';

// ── Helpers ───────────────────────────────────────────────────────────────

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'uuid-1',
  title: 'Tarea 1',
  description: '',
  status: 'pending',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const apiError = (message: string, statusCode = 400): ApiError => ({ message, statusCode });

// ── Setup ─────────────────────────────────────────────────────────────────

describe('TaskListPageComponent', () => {
  let component: TaskListPageComponent;
  let fixture: ComponentFixture<TaskListPageComponent>;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    taskServiceSpy = jasmine.createSpyObj('TaskService', [
      'getTasks',
      'createTask',
      'updateTask',
      'deleteTask',
      'advanceStatus',
    ]);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // Comportamiento por defecto: devuelve lista vacía
    taskServiceSpy.getTasks.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [TaskListPageComponent],
      providers: [
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // llama a ngOnInit → loadTasks
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  // ── loadTasks ────────────────────────────────────────────────────────────

  describe('loadTasks', () => {
    it('puebla tasks y apaga isLoading al completar', fakeAsync(() => {
      const task = makeTask();
      taskServiceSpy.getTasks.and.returnValue(of([task]));

      component.loadTasks();
      tick();

      expect(component.tasks).toEqual([task]);
      expect(component.isLoading).toBeFalse();
      expect(component.loadError).toBeNull();
    }));

    it('almacena el mensaje de error y apaga isLoading si falla', fakeAsync(() => {
      taskServiceSpy.getTasks.and.returnValue(
        throwError(() => apiError('Error de conexión', 0))
      );

      component.loadTasks();
      tick();

      expect(component.tasks).toEqual([]);
      expect(component.loadError).toBe('Error de conexión');
      expect(component.isLoading).toBeFalse();
    }));
  });

  // ── Contadores ───────────────────────────────────────────────────────────

  describe('contadores de estado', () => {
    beforeEach(() => {
      component.tasks = [
        makeTask({ id: '1', status: 'pending' }),
        makeTask({ id: '2', status: 'pending' }),
        makeTask({ id: '3', status: 'in_progress' }),
        makeTask({ id: '4', status: 'done' }),
      ];
    });

    it('pendingCount cuenta solo las tareas pending', () => {
      expect(component.pendingCount).toBe(2);
    });

    it('inProgressCount cuenta solo las tareas in_progress', () => {
      expect(component.inProgressCount).toBe(1);
    });

    it('doneCount cuenta solo las tareas done', () => {
      expect(component.doneCount).toBe(1);
    });
  });

  // ── openCreateForm / openEditForm / closeForm ────────────────────────────

  describe('gestión del formulario', () => {
    it('openCreateForm limpia selectedTask y abre el formulario', () => {
      component.selectedTask = makeTask();
      component.openCreateForm();

      expect(component.showForm).toBeTrue();
      expect(component.selectedTask).toBeNull();
      expect(component.formError).toBeNull();
    });

    it('openEditForm asigna la tarea y abre el formulario', () => {
      const task = makeTask();
      component.openEditForm(task);

      expect(component.showForm).toBeTrue();
      expect(component.selectedTask).toEqual(task);
    });

    it('closeForm resetea el estado del formulario', () => {
      component.showForm = true;
      component.selectedTask = makeTask();
      component.formError = 'error';

      component.closeForm();

      expect(component.showForm).toBeFalse();
      expect(component.selectedTask).toBeNull();
      expect(component.formError).toBeNull();
    });
  });

  // ── createTask ───────────────────────────────────────────────────────────

  describe('onFormSubmit → createTask', () => {
    it('añade la nueva tarea al principio de la lista y cierra el formulario', fakeAsync(() => {
      const newTask = makeTask({ id: 'new-1', title: 'Nueva' });
      taskServiceSpy.createTask.and.returnValue(of(newTask));
      component.tasks = [makeTask({ id: 'old-1' })];

      component.onFormSubmit({ title: 'Nueva', description: '', status: 'pending' });
      tick();

      expect(component.tasks[0]).toEqual(newTask);
      expect(component.tasks).toHaveSize(2);
      expect(component.showForm).toBeFalse();
    }));

    it('asigna formError si createTask falla', fakeAsync(() => {
      taskServiceSpy.createTask.and.returnValue(
        throwError(() => apiError('El campo "title" es obligatorio.'))
      );

      component.onFormSubmit({ title: '', description: '', status: 'pending' });
      tick();

      expect(component.formError).toBe('El campo "title" es obligatorio.');
      expect(component.showForm).toBeFalse(); // closeForm no se llama en error
    }));
  });

  // ── updateTask ───────────────────────────────────────────────────────────

  describe('onFormSubmit → updateTask', () => {
    it('reemplaza la tarea en la lista y cierra el formulario', fakeAsync(() => {
      const original = makeTask({ id: 'uuid-1', title: 'Original' });
      const updated = { ...original, title: 'Actualizada' };
      taskServiceSpy.updateTask.and.returnValue(of(updated));

      component.tasks = [original];
      component.selectedTask = original;
      component.onFormSubmit({ title: 'Actualizada' });
      tick();

      expect(component.tasks[0].title).toBe('Actualizada');
      expect(component.showForm).toBeFalse();
    }));
  });

  // ── deleteTask ───────────────────────────────────────────────────────────

  describe('confirmDelete', () => {
    it('elimina la tarea de la lista', fakeAsync(() => {
      const task = makeTask({ id: 'uuid-1' });
      taskServiceSpy.deleteTask.and.returnValue(of({ message: 'Eliminada.' }));

      component.tasks = [task, makeTask({ id: 'uuid-2' })];
      component.taskToDelete = task;

      component.confirmDelete();
      tick();

      expect(component.tasks).toHaveSize(1);
      expect(component.tasks[0].id).toBe('uuid-2');
    }));

    it('no hace nada si taskToDelete es null', fakeAsync(() => {
      component.taskToDelete = null;
      component.confirmDelete();
      tick();

      expect(taskServiceSpy.deleteTask).not.toHaveBeenCalled();
    }));
  });

  // ── advanceStatus ────────────────────────────────────────────────────────

  describe('onAdvanceTask', () => {
    it('actualiza la tarea en la lista con el estado avanzado', fakeAsync(() => {
      const task = makeTask({ id: 'uuid-1', status: 'pending' });
      const advanced = { ...task, status: 'in_progress' as const };
      taskServiceSpy.advanceStatus.and.returnValue(of(advanced));

      component.tasks = [task];
      component.onAdvanceTask(task);
      tick();

      expect(component.tasks[0].status).toBe('in_progress');
    }));

    it('agrega un toast de error si advanceStatus falla', fakeAsync(() => {
      const task = makeTask({ status: 'pending' });
      taskServiceSpy.advanceStatus.and.returnValue(
        throwError(() => apiError('Error al avanzar.'))
      );

      component.tasks = [task];
      component.onAdvanceTask(task);
      tick();

      expect(component.toasts).toHaveSize(1);
      expect(component.toasts[0].type).toBe('error');
    }));
  });

  // ── onViewTask ───────────────────────────────────────────────────────────

  describe('onViewTask', () => {
    it('navega a la ruta de detalle de la tarea', () => {
      const task = makeTask({ id: 'uuid-1' });
      component.onViewTask(task);

      expect(routerSpy.navigate).toHaveBeenCalledWith(['uuid-1']);
    });
  });
});
