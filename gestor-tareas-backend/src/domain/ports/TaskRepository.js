/**
 * Puerto (interfaz) del repositorio de tareas.
 * Define el contrato que debe cumplir cualquier adaptador de persistencia.
 */
class TaskRepository {
  async findAll() {
    throw new Error('TaskRepository.findAll() debe ser implementado.');
  }

  async findById(id) {
    throw new Error('TaskRepository.findById() debe ser implementado.');
  }

  async save(task) {
    throw new Error('TaskRepository.save() debe ser implementado.');
  }

  async update(task) {
    throw new Error('TaskRepository.update() debe ser implementado.');
  }

  async delete(id) {
    throw new Error('TaskRepository.delete() debe ser implementado.');
  }
}

module.exports = TaskRepository;
