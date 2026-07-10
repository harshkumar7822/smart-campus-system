import { Event } from '../events/event.model.js';
import { Notification } from '../notifications/notification.model.js';
import { Registration } from '../registrations/registration.model.js';
import { Society } from '../societies/society.model.js';
import { User } from '../users/user.model.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const activeEventFilter = { status: { $ne: 'ARCHIVED' } };

    if (req.user.role === 'SUPER_ADMIN') {
      const [users, societies, events, hackathons, pendingEvents, registrations] = await Promise.all([
        User.countDocuments(),
        Society.countDocuments({ isActive: true }),
        Event.countDocuments(activeEventFilter),
        Event.countDocuments({ ...activeEventFilter, eventType: 'hackathon' }),
        Event.countDocuments({ ...activeEventFilter, status: 'PENDING' }),
        Registration.countDocuments({ status: { $ne: 'CANCELLED' } })
      ]);
      return res.json({ users, societies, events, hackathons, pendingApprovals: pendingEvents, registrations });
    }

    if (req.user.role === 'SOCIETY_ADMIN') {
      const societies = await Society.find({ admins: req.user._id }).select('_id');
      const ids = societies.map((society) => society._id);
      const societyEventFilter = { ...activeEventFilter, society: { $in: ids } };
      const [events, hackathons, pendingEvents] = await Promise.all([
        Event.countDocuments(societyEventFilter),
        Event.countDocuments({ ...societyEventFilter, eventType: 'hackathon' }),
        Event.countDocuments({ ...societyEventFilter, status: 'PENDING' })
      ]);
      return res.json({ societies: ids.length, events, hackathons, pendingApprovals: pendingEvents });
    }

    const [registrations, unreadNotifications] = await Promise.all([
      Registration.countDocuments({ student: req.user._id, status: { $ne: 'CANCELLED' } }),
      Notification.countDocuments({ user: req.user._id, readAt: null })
    ]);
    res.json({ registrations, unreadNotifications, interests: req.user.interests?.length || 0 });
  } catch (error) {
    next(error);
  }
}
