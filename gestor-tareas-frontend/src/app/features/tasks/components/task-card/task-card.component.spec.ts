import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { TaskCardComponent } from './task-card.component';
import { Task } from '../../../../core/models/task.model';

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'uuid-1',
  title: 'Tarea de prueba',
  description: 'Una descripción',
  status: 'pending',
  createdAt: '2024-06-15T10:00:00.000Z',
  updatedAt: '2024-06-15T10:00:00.000Z',
  ...overrides,
});

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskCardComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = makeTask();
    fixture.detectChanges();
  });

  // ── Propiedades computadas ───────────────────────────────────────────────

  describe('canAdvance', () => {
    it('es true cuando el estado es pending', () => {
      component.task = makeTask({ status: 'pending' });
      expect(component.canAdvance).toBeTrue();
    });

    it('es true cuando el estado es in_progress', () => {
      component.task = makeTask({ status: 'in_progress' });
      expect(component.canAdvance).toBeTrue();
    });

    it('es false cuando el estado es done', () => {
      component.task = makeTask({ status: 'done' });
      expect(component.canAdvance).toBeFalse();
    });
  });

  describe('nextStatusLabel', () => {
    it('retorna "En progreso" cuando el estado es pending', () => {
      component.task = makeTask({ status: 'pending' });
      expect(component.nextStatusLabel).toBe('En progreso');
    });

    it('retorna "Completada" cuando el estado es in_progress', () => {
      component.task = makeTask({ status: 'in_progress' });
      expect(component.nextStatusLabel).toBe('Completada');
    });

    it('retorna cadena vacía cuando el estado es done', () => {
      component.task = makeTask({ status: 'done' });
      expect(component.nextStatusLabel).toBe('');
    });
  });

  describe('formattedDate', () => {
    it('formatea la fecha en es-ES (contiene el año)', () => {
      component.task = makeTask({ createdAt: '2024-06-15T10:00:00.000Z' });
      expect(component.formattedDate).toContain('2024');
    });
  });

  // ── Emisión de eventos ───────────────────────────────────────────────────

  describe('emisión de eventos', () => {
    it('emite la tarea al llamar onView()', () => {
      let emitted: Task | undefined;
      component.view.subscribe((t: Task) => (emitted = t));

      component.onView();

      expect(emitted).toEqual(component.task);
    });

    it('emite la tarea al llamar onEdit()', () => {
      let emitted: Task | undefined;
      component.edit.subscribe((t: Task) => (emitted = t));

      component.onEdit();

      expect(emitted).toEqual(component.task);
    });

    it('emite la tarea al llamar onDelete()', () => {
      let emitted: Task | undefined;
      component.delete.subscribe((t: Task) => (emitted = t));

      component.onDelete();

      expect(emitted).toEqual(component.task);
    });

    it('emite la tarea al llamar onAdvance()', () => {
      let emitted: Task | undefined;
      component.advance.subscribe((t: Task) => (emitted = t));

      component.onAdvance();

      expect(emitted).toEqual(component.task);
    });
  });
});
