const axios = require('axios');
const Employee = require('../models/Employee');

// Helper: call OpenRouter/OpenAI-compatible API
const callAI = async (prompt) => {
  const response = await axios.post(
    `${process.env.OPENROUTER_BASE_URL}/chat/completions`,
    {
      model: process.env.AI_MODEL || 'openai/gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert HR analyst specializing in employee performance evaluation, talent development, and workforce planning. Provide structured, actionable recommendations.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Employee Analytics System',
      },
    }
  );

  return response.data.choices[0].message.content;
};

// @desc    Get AI recommendation for one or more employees
// @route   POST /api/ai/recommend
// @access  Private
const getRecommendation = async (req, res, next) => {
  try {
    const { employeeIds } = req.body;

    if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of employee IDs' });
    }

    const employees = await Employee.find({ _id: { $in: employeeIds } });

    if (employees.length === 0) {
      return res.status(404).json({ success: false, message: 'No employees found with the provided IDs' });
    }

    const employeeData = employees
      .map(
        (e) =>
          `- Name: ${e.name}, Department: ${e.department}, Skills: ${e.skills.join(', ')}, ` +
          `Performance Score: ${e.performanceScore}/100, Experience: ${e.experience} years`
      )
      .join('\n');

    const prompt =
      employees.length === 1
        ? `Analyze the following employee and provide:
1. Promotion Recommendation (Yes/No and reasoning)
2. Training Suggestions (specific courses or skills to develop)
3. Overall AI Feedback (strengths and areas for improvement)

Employee:
${employeeData}

Respond in a clear structured format with labeled sections.`
        : `Analyze the following employees and provide:
1. Individual recommendations for each employee (promotion, training, feedback)
2. Overall ranking from best to least performer with reasoning
3. Team-level insights and suggestions

Employees:
${employeeData}

Respond in a clear structured format.`;

    const aiResponse = await callAI(prompt);

    res.status(200).json({
      success: true,
      employees: employees.map((e) => ({ id: e._id, name: e.name })),
      recommendation: aiResponse,
    });
  } catch (error) {
    if (error.response) {
      return res.status(502).json({
        success: false,
        message: 'AI API error',
        detail: error.response.data?.error?.message || 'Unknown AI API error',
      });
    }
    next(error);
  }
};

// @desc    Rank all employees using AI
// @route   GET /api/ai/rank
// @access  Private
const rankEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ performanceScore: -1 });

    if (employees.length === 0) {
      return res.status(404).json({ success: false, message: 'No employees found' });
    }

    const employeeData = employees
      .map(
        (e, i) =>
          `${i + 1}. ${e.name} (${e.department}) — Score: ${e.performanceScore}/100, ` +
          `Experience: ${e.experience} yrs, Skills: ${e.skills.join(', ')}`
      )
      .join('\n');

    const prompt = `You are an HR analyst. Given the following employees ranked by performance score, provide:
1. Validated ranking with brief reasoning for each
2. Top 3 employees recommended for promotion
3. Employees who need immediate training/support
4. Overall team health summary

Employees (pre-sorted by score):
${employeeData}`;

    const aiResponse = await callAI(prompt);

    res.status(200).json({
      success: true,
      totalEmployees: employees.length,
      ranking: aiResponse,
    });
  } catch (error) {
    if (error.response) {
      return res.status(502).json({
        success: false,
        message: 'AI API error',
        detail: error.response.data?.error?.message || 'Unknown AI API error',
      });
    }
    next(error);
  }
};

module.exports = { getRecommendation, rankEmployees };
