/**
 * @desc    Submit user feedback securely via backend
 * @route   POST /api/feedback
 * @access  Private
 */
const submitFeedback = async (req, res) => {
  try {
    const { category, message } = req.body;

    if (!category || !message) {
      return res.status(400).json({ success: false, message: 'Please provide both category and message' });
    }

  // User details are securely extracted from the JWT token via `protect` middleware
  const user = req.user; 
  const divisionName = user.divisionId ? (user.divisionId.name || user.divisionId) : "No Division";

  const templateParams = {
    name: user.name || "Unknown Name",
    roll_no: user.rollNo || user.username || "Unknown Roll/ID",
    role: user.role || "Unknown Role",
    division: divisionName,
    app_version: req.headers['x-app-version'] || '1.0.0', // Passed from client
    category: category,
    message: message,
    submitted_at: new Date().toLocaleString(),
  };

  const payload = {
    service_id: process.env.EMAILJS_SERVICE_ID,
    template_id: process.env.EMAILJS_TEMPLATE_ID,
    user_id: process.env.EMAILJS_PUBLIC_KEY,
    accessToken: process.env.EMAILJS_PRIVATE_KEY, // REQUIRED for Strict Mode
    template_params: templateParams,
  };

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('EmailJS API Error:', errorText);
      return res.status(500).json({ success: false, message: `EmailJS Backend Error: ${errorText}` });
    }

    res.status(200).json({ success: true, message: 'Feedback sent successfully' });
  } catch (error) {
    console.error('Feedback Submission Error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to send feedback securely' });
  }
};

export { submitFeedback };
