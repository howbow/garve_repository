import { sendLead } from '../../server/crm.js';
import { handleLead } from '../../server/lead.js';

export const onRequestPost = ({ request, env }) => handleLead(request, env, sendLead);
