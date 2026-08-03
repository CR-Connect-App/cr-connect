import Poll from '../models/Poll.js';
import { dispatchAutomatedNotification } from '../services/notificationService.js';

// Get Polls (filtered by division and gender)
export const getPolls = async (req, res) => {
  try {
    const divisionId = req.user.divisionId?._id || req.user.divisionId;

    let filter = {};
    if (divisionId && req.role !== 'superadmin') {
      filter.divisionId = divisionId;
    }

    if (req.user && req.user.gender === 'male' && req.role === 'student') {
      filter.isGirlsOnly = false;
    }

    const polls = await Poll.find(filter)
      .populate('createdBy', 'name rollNo role avatar')
      .sort({ createdAt: -1 });

    // Format with student voted status
    const userId = req.user._id.toString();
    const formatted = polls.map((p) => {
      const myVote = p.voters.find((v) => v.userId.toString() === userId);
      const totalVotes = p.options.reduce((sum, opt) => sum + opt.votes, 0);

      return {
        ...p.toObject(),
        totalVotes,
        hasVoted: !!myVote,
        userVotedOption: myVote ? myVote.optionIndex : null,
      };
    });

    res.json({ success: true, count: formatted.length, polls: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create Poll (CR / LR)
export const createPoll = async (req, res) => {
  try {
    const { question, options, isGirlsOnly, expiresAt } = req.body;
    if (!question || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ success: false, message: 'Question and at least 2 options are required' });
    }

    const isLR = req.role === 'lr';
    const isGirlsOnlyFlag = isLR && (isGirlsOnly === true || isGirlsOnly === 'true');

    const formattedOptions = options.map((opt) => ({
      text: typeof opt === 'string' ? opt.trim() : opt.text.trim(),
      votes: 0,
    }));

    const poll = await Poll.create({
      question: question.trim(),
      options: formattedOptions,
      isGirlsOnly: isGirlsOnlyFlag,
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      createdBy: req.user._id,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    const populated = await Poll.findById(poll._id).populate('createdBy', 'name rollNo role avatar');

    dispatchAutomatedNotification({
      divisionId: req.user.divisionId?._id || req.user.divisionId,
      gender: isGirlsOnlyFlag ? 'female' : null,
      excludeUserId: req.user._id,
      title: isGirlsOnlyFlag ? '🌸 Girls Poll: Cast Your Vote' : '📊 New Division Poll',
      message: question.trim(),
      type: 'poll',
      relatedId: poll._id,
      dataPayload: { pollId: String(poll._id) },
    }).catch((e) => console.error('Auto notify poll error:', e.message));

    res.status(201).json({ success: true, poll: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Vote on a Poll
export const votePoll = async (req, res) => {
  try {
    let selectedIdx = req.body.optionIndex;
    if (selectedIdx === undefined && Array.isArray(req.body.optionIndexes)) {
      selectedIdx = req.body.optionIndexes[0];
    }
    selectedIdx = Number(selectedIdx);

    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ success: false, message: 'Poll not found' });

    if (poll.isGirlsOnly && req.user.gender !== 'female') {
      return res.status(403).json({ success: false, message: 'This poll is restricted to female students.' });
    }

    if (isNaN(selectedIdx) || selectedIdx < 0 || selectedIdx >= poll.options.length) {
      return res.status(400).json({ success: false, message: 'Invalid option selected' });
    }

    const userId = req.user._id.toString();
    const existingVoteIndex = poll.voters.findIndex((v) => v.userId && v.userId.toString() === userId);

    if (existingVoteIndex > -1) {
      // Change vote
      const prevOption = poll.voters[existingVoteIndex].optionIndex;
      if (poll.options[prevOption]) {
        poll.options[prevOption].votes = Math.max(0, (poll.options[prevOption].votes || 0) - 1);
      }
      poll.options[selectedIdx].votes = (poll.options[selectedIdx].votes || 0) + 1;
      poll.voters[existingVoteIndex].optionIndex = selectedIdx;
      poll.voters[existingVoteIndex].votedAt = new Date();
    } else {
      // New vote
      poll.options[selectedIdx].votes = (poll.options[selectedIdx].votes || 0) + 1;
      poll.voters.push({
        userId: req.user._id,
        optionIndex: selectedIdx,
        votedAt: new Date(),
      });
    }

    await poll.save();

    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    res.json({
      success: true,
      message: 'Vote recorded!',
      poll: {
        ...poll.toObject(),
        totalVotes,
        hasVoted: true,
        userVotedOption: selectedIdx,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
