import { useQuery } from '@tanstack/react-query'
import * as api from '@/api/attachments'

export const useAttachments = (params) =>
  useQuery({ queryKey: ['attachments', params], queryFn: () => api.getAttachments(params).then((r) => r.data) })
