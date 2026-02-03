import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import {
  type ProjectRequest,
  type ProjectStatus,
  type Project,
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
  searchProjects,
  updateProjectStatus,
  type FetchProjectsParams,
  validateProjectStatusTransition,
} from '@redux/features/project'

export function useProjectActions() {
  const dispatch = useAppDispatch()

  const handleCreate = async (payload: ProjectRequest) => {
    try {
      await dispatch(createProject(payload)).unwrap()
      message.success('Projet créé avec succès')
      return true
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Erreur lors de la création du projet')
      console.error('Create project error:', error)
      return false
    }
  }

  const handleUpdate = async (id: number, payload: ProjectRequest) => {
    try {
      await dispatch(updateProject({ ...payload, id })).unwrap()
      message.success('Projet mis à jour avec succès')
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la mise à jour du projet'
      )
      console.error('Update project error:', error)
      return false
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteProject(id)).unwrap()
      message.success('Projet supprimé avec succès')
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la suppression du projet'
      )
      console.error('Delete project error:', error)
      return false
    }
  }

  const handleFetchProjects = async (params?: FetchProjectsParams) => {
    try {
      await dispatch(fetchProjects(params ?? {})).unwrap()
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors du chargement des projets'
      )
      console.error('Fetch projects error:', error)
    }
  }

  const handleSearchProjects = async (params: { query: string; page?: number; size?: number }) => {
    try {
      await dispatch(searchProjects(params)).unwrap()
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la recherche des projets'
      )
      console.error('Search projects error:', error)
    }
  }

  const handleUpdateStatus = async (currentProject: Project, newStatus: ProjectStatus) => {
    try {
      validateProjectStatusTransition(currentProject.status, newStatus)
      await dispatch(
        updateProjectStatus({
          id: currentProject.id,
          status: newStatus,
        })
      ).unwrap()

      message.success(`Projet passé à ${newStatus}`)
      return true
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Erreur lors de la mise à jour du statut'
      )
      console.error('Update status error:', error)
      return false
    }
  }

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleFetchProjects,
    handleSearchProjects,
    handleUpdateStatus,
  }
}
