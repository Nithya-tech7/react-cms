import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { parseId } from '../../utils/common.schema.js'
import { enquiryListQuerySchema, enquiryUpdateSchema } from './enquiries.schema.js'
import { deleteEnquiry, listEnquiries, setEnquiryRead } from './enquiries.service.js'

// Reading enquiries: admins and editors
export const enquiriesRouter = Router()

enquiriesRouter.use(requireAuth, requireRole('ADMIN', 'EDITOR'))

enquiriesRouter.get('/', async (req, res) => {
  res.json(await listEnquiries(enquiryListQuerySchema.parse(req.query)))
})

enquiriesRouter.patch('/:id', validate(enquiryUpdateSchema), async (req, res) => {
  res.json(await setEnquiryRead(parseId(req.params.id), req.body.isRead))
})

enquiriesRouter.delete('/:id', async (req, res) => {
  await deleteEnquiry(parseId(req.params.id))
  res.status(204).end()
})