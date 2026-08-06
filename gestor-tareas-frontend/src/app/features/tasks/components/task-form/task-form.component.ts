import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import {
  Task,
  CreateTaskPayload,
  UpdateTaskPayload,
  TASK_STATUS_OPTIONS,
} from '../../../../core/models/task.model';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css'],
})
export class TaskFormComponent implements OnInit, OnDestroy, OnChanges {
  /** Si se pasa una tarea, el formulario está en modo edición */
  @Input() task: Task | null = null;
  @Input() isLoading = false;
  /** Error devuelto por el backend (400, 500, etc.) */
  @Input() serverError: string | null = null;

  @Output() formSubmit = new EventEmitter<CreateTaskPayload | UpdateTaskPayload>();
  @Output() formCancel = new EventEmitter<void>();

  form!: FormGroup;
  statusOptions = TASK_STATUS_OPTIONS;
  visible = false;

  get isEditMode(): boolean {
    return this.task !== null;
  }

  get titleLabel(): string {
    return this.isEditMode ? 'Editar tarea' : 'Nueva tarea';
  }

  get submitLabel(): string {
    if (this.isLoading) return this.isEditMode ? 'Guardando…' : 'Creando…';
    return this.isEditMode ? 'Guardar cambios' : 'Crear tarea';
  }

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.buildForm();
    setTimeout(() => (this.visible = true), 10);
    document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Cuando llega un nuevo serverError, aseguramos que sea visible.
    // Cuando el error se limpia (null), no hacemos nada extra.
  }

  private buildForm(): void {
    this.form = this.fb.group({
      title: [
        this.task?.title ?? '',
        [Validators.required, Validators.minLength(1)],
      ],
      description: [
        this.task?.description ?? '',
        [],
      ],
      status: [
        this.task?.status ?? 'pending',
        [Validators.required],
      ],
    });

    // Limpiar el error del servidor cuando el usuario modifica el formulario
    this.form.valueChanges.subscribe(() => {
      if (this.serverError) {
        this.serverError = null;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.isLoading) return;
    this.formSubmit.emit(this.form.value);
  }

  onCancel(): void {
    this.formCancel.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('task-form__backdrop')) {
      this.onCancel();
    }
  }

  // Accesores para errores en plantilla
  fieldError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.touched && ctrl.hasError(error));
  }

  fieldInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && ctrl.touched);
  }
}
