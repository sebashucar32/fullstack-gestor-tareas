import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { TaskFormComponent } from './task-form.component';
import { Task, CreateTaskPayload, UpdateTaskPayload } from '../../../../core/models/task.model';

const SAMPLE_TASK: Task = {
  id: 'uuid-1',
  title: 'Tarea existente',
  description: 'Descripción',
  status: 'in_progress',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;

  async function setup(task: Task | null = null) {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [TaskFormComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    component.task = task;
    fixture.detectChanges();
    // El setTimeout de visible=true
    tick(20);
    fixture.detectChanges();
  }

  // ── Modo creación ────────────────────────────────────────────────────────

  describe('modo creación (task = null)', () => {
    beforeEach(fakeAsync(() => setup(null)));

    it('isEditMode es false', () => {
      expect(component.isEditMode).toBeFalse();
    });

    it('el formulario inicia con valores vacíos / pending', () => {
      expect(component.form.get('title')!.value).toBe('');
      expect(component.form.get('status')!.value).toBe('pending');
    });

    it('el formulario es inválido si el título está vacío', () => {
      component.form.get('title')!.setValue('');
      component.form.get('title')!.markAsTouched();
      expect(component.form.invalid).toBeTrue();
      expect(component.fieldError('title', 'required')).toBeTrue();
    });

    it('onSubmit no emite si el formulario es inválido', () => {
      let emitted = false;
      component.formSubmit.subscribe(() => (emitted = true));
      component.form.get('title')!.setValue('');

      component.onSubmit();

      expect(emitted).toBeFalse();
    });

    it('onSubmit emite el payload cuando el formulario es válido', () => {
      let payload: CreateTaskPayload | UpdateTaskPayload | undefined;
      component.formSubmit.subscribe((p) => (payload = p));

      component.form.setValue({ title: 'Nueva tarea', description: 'Desc', status: 'pending' });
      component.onSubmit();

      expect(payload).toEqual({ title: 'Nueva tarea', description: 'Desc', status: 'pending' });
    });
  });

  // ── Modo edición ─────────────────────────────────────────────────────────

  describe('modo edición (task != null)', () => {
    beforeEach(fakeAsync(() => setup(SAMPLE_TASK)));

    it('isEditMode es true', () => {
      expect(component.isEditMode).toBeTrue();
    });

    it('el formulario se inicializa con los valores de la tarea', () => {
      expect(component.form.get('title')!.value).toBe(SAMPLE_TASK.title);
      expect(component.form.get('description')!.value).toBe(SAMPLE_TASK.description);
      expect(component.form.get('status')!.value).toBe(SAMPLE_TASK.status);
    });

    it('onSubmit emite el payload con los valores modificados', () => {
      let payload: UpdateTaskPayload | undefined;
      component.formSubmit.subscribe((p) => (payload = p as UpdateTaskPayload));

      component.form.get('title')!.setValue('Título editado');
      component.onSubmit();

      expect(payload!.title).toBe('Título editado');
    });
  });

  // ── Cancelar ─────────────────────────────────────────────────────────────

  describe('cancelar', () => {
    beforeEach(fakeAsync(() => setup(null)));

    it('onCancel emite el evento formCancel', () => {
      let cancelled = false;
      component.formCancel.subscribe(() => (cancelled = true));

      component.onCancel();

      expect(cancelled).toBeTrue();
    });
  });

  // ── serverError se limpia al modificar el formulario ────────────────────

  describe('serverError', () => {
    beforeEach(fakeAsync(() => setup(null)));

    it('el serverError se pone a null cuando el usuario modifica el formulario', () => {
      component.serverError = 'El campo "title" es obligatorio.';
      fixture.detectChanges();

      component.form.get('title')!.setValue('Algo');

      expect(component.serverError).toBeNull();
    });
  });

  // ── fieldInvalid ─────────────────────────────────────────────────────────

  describe('fieldInvalid', () => {
    beforeEach(fakeAsync(() => setup(null)));

    it('retorna false si el campo no ha sido tocado, aunque sea inválido', () => {
      component.form.get('title')!.setValue('');
      expect(component.fieldInvalid('title')).toBeFalse();
    });

    it('retorna true si el campo fue tocado y es inválido', () => {
      const ctrl = component.form.get('title')!;
      ctrl.setValue('');
      ctrl.markAsTouched();
      expect(component.fieldInvalid('title')).toBeTrue();
    });
  });
});
