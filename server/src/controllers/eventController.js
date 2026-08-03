import Event from '../models/Event.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

export const getEvents = async (req, res) => {
  try {
    const { category } = req.query;
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {
      $or: [{ divisionId: null }, { divisionId }],
    };

    if (req.user && req.user.gender === 'male' && req.role === 'student') {
      filter.isGirlsOnly = false;
    }

    if (category) filter.category = category;

    const events = await Event.find(filter)
      .populate('createdBy', 'name rollNo role avatar')
      .sort({ eventDate: 1 });

    const userId = req.user._id.toString();
    const formatted = events.map((e) => ({
      ...e.toObject(),
      isAttending: e.attendees.some((a) => a.toString() === userId),
      attendeesCount: e.attendees.length,
    }));

    res.json({ success: true, count: formatted.length, events: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { title, description, category, venue, eventDate, registrationLink, isGirlsOnly } = req.body;
    if (!title || !venue || !eventDate) {
      return res.status(400).json({ success: false, message: 'Title, Venue, and Date are required' });
    }

    const isLR = req.role === 'lr';
    const isGirlsOnlyFlag = isLR && (isGirlsOnly === true || isGirlsOnly === 'true');

    let bannerUrl = '';
    if (req.file) {
      bannerUrl = `/uploads/${req.file.filename}`;
    }

    const event = await Event.create({
      title: title.trim(),
      description: description || '',
      category: category || 'workshop',
      venue: venue.trim(),
      eventDate: new Date(eventDate),
      registrationLink: registrationLink || '',
      bannerUrl,
      isGirlsOnly: isGirlsOnlyFlag,
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      createdBy: req.user._id,
      attendees: [req.user._id],
    });

    const populated = await Event.findById(event._id).populate('createdBy', 'name rollNo role avatar');

    dispatchAutomatedNotification({
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      gender: isGirlsOnlyFlag ? 'female' : null,
      excludeUserId: req.user._id,
      title: `🏆 New Event: ${title.trim()}`,
      message: `${category.toUpperCase()} event on ${new Date(eventDate).toLocaleDateString()} at ${venue}.`,
      type: 'event',
      relatedId: event._id,
      dataPayload: { eventId: String(event._id) },
    }).catch((e) => console.error('Auto notify event error:', e.message));

    res.status(201).json({ success: true, event: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const rsvpEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const userId = req.user._id.toString();
    const index = event.attendees.findIndex((a) => a.toString() === userId);

    let isAttending;
    if (index > -1) {
      event.attendees.splice(index, 1);
      isAttending = false;
    } else {
      event.attendees.push(req.user._id);
      isAttending = true;
    }

    await event.save();
    res.json({
      success: true,
      isAttending,
      attendeesCount: event.attendees.length,
      message: isAttending ? 'RSVP confirmed!' : 'RSVP cancelled',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
