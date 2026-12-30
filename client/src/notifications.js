import { toast } from 'react-toastify'

export const notify = {
  success: (message, containerId = 'app') => toast.success(message, { containerId }),
  error: (message, containerId = 'app') => toast.error(message, { containerId }),
  info: (message, containerId = 'app') => toast.info(message, { containerId }),
}
