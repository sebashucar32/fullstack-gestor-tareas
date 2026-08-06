import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TaskListPageComponent } from './pages/task-list-page/task-list-page.component';
import { TaskDetailPageComponent } from './pages/task-detail-page/task-detail-page.component';

const routes: Routes = [
  { path: '',       component: TaskListPageComponent },
  { path: ':id',    component: TaskDetailPageComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TasksRoutingModule {}
