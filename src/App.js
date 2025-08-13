import React, { useState, useEffect } from 'react';

// Helper function to get initial state from localStorage
const getInitialState = (key, defaultValue) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key “${key}”:`, error);
    return defaultValue;
  }
};

// --- Template Definitions ---
const contentTemplates = {
  GENERAL: 'General Prompt',
  SEO_BLOG: 'SEO Blog Post',
  SOCIAL_MEDIA: 'Social Media Post',
  EMAIL: 'Email',
};

// Main App Component
const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  
  const [tasks, setTasks] = useState(() => getInitialState('tasks', {
    'To Do': [
      { id: 'task-1', content: 'Write article for Builder Online', job: 'Builder Online', subtasks: [
          { id: 'sub-1', content: 'Research competitors', completed: true },
          { id: 'sub-2', content: 'Outline article structure', completed: false },
          { id: 'sub-3', content: 'Book interview with expert', completed: false },
      ]},
      { id: 'task-2', content: 'Draft comms for Indigenous Midwifery team', job: 'Ontario Midwives', subtasks: [] },
      { id: 'task-5', content: 'Learn 10 new French words', job: 'Personal', subtasks: [] },
    ],
    'In Progress': [
        { id: 'task-3', content: 'Develop marketing campaign for Gatekeeper Systems', job: 'Gatekeeper Systems', subtasks: [] },
        { id: 'task-6', content: '30-minute workout', job: 'Personal', subtasks: [] },
    ],
    'Done': [
        { id: 'task-4', content: 'Update Gusto Digital website', job: 'Gusto Digital', subtasks: [] },
        { id: 'task-7', content: 'Stretch for 15 minutes', job: 'Personal', subtasks: [] },
    ],
  }));
  
  const [jobs, setJobs] = useState(() => getInitialState('jobs', [
    { 
      name: 'Builder Online', 
      color: '#3b82f6', // blue-500
      context: 'Audience is construction industry professionals. Tone should be informative, professional, and forward-looking. Focus on innovation and practical application.',
      history: []
    },
    { 
      name: 'Ontario Midwives', 
      color: '#22c55e', // green-500
      context: 'For the Indigenous Midwifery team. Tone must be respectful, community-oriented, and culturally sensitive. Use clear, accessible language. Emphasize collaboration and support.',
      history: []
    },
    { 
      name: 'Gatekeeper Systems', 
      color: '#eab308', // yellow-500
      context: 'Target audience is retail loss prevention managers. Tone is authoritative, data-driven, and focused on ROI. Highlight security, efficiency, and cost savings.',
      history: []
    },
    { 
      name: 'Gusto Digital', 
      color: '#a855f7', // purple-500
      context: 'My own company. Tone is creative, client-focused, and confident. Showcase expertise in web design, user experience, and digital marketing.',
      history: []
    },
  ]));
  
  const [personalGoals, setPersonalGoals] = useState(() => getInitialState('personalGoals', [
      { id: 1, goal: 'Workout' },
      { id: 2, goal: 'Fix Posture' },
      { id: 3, goal: 'Stretch' },
      { id: 4, goal: 'Learn French' },
  ]));
  
  const [dailyPlan, setDailyPlan] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);

  // Effect to save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('personalGoals', JSON.stringify(personalGoals));
  }, [personalGoals]);

  const updateJobState = (jobName, updatedData) => {
    setJobs(jobs.map(job => job.name === jobName ? { ...job, ...updatedData } : job));
  };

  const planDay = async () => {
      setIsPlanning(true);
      setDailyPlan('');
      const allTasks = Object.values(tasks).flat().map(t => {
          const subtaskText = t.subtasks.length > 0 ? ` (Subtasks: ${t.subtasks.map(st => st.content).join(', ')})` : '';
          return t.content + subtaskText;
      });
      const prompt = `Based on the following tasks and goals, create a prioritized daily schedule. For each task, please provide a reasonable time estimate in parentheses (e.g., "Est: 1.5 hours"). Tasks: ${allTasks.join('; ')}. Personal Goals: ${personalGoals.map(g => g.goal).join(', ')}.`;

      let chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
      const payload = { contents: chatHistory };
      const apiKey = ""; // Leave as is
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

      try {
          const response = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
          const result = await response.json();
          if (result.candidates && result.candidates.length > 0 &&
              result.candidates[0].content && result.candidates[0].content.parts &&
              result.candidates[0].content.parts.length > 0) {
              const text = result.candidates[0].content.parts[0].text;
              setDailyPlan(text);
          } else {
              setDailyPlan('Error: Could not generate a plan.');
          }
      } catch (error) {
          setDailyPlan('Error: Could not generate a plan.');
      } finally {
          setIsPlanning(false);
      }
  };


  return (
    <div className="bg-gray-100 min-h-screen font-sans">
      <header className="bg-white shadow-md sticky top-0 z-20">
        <nav className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="text-xl font-bold text-gray-800">
              Life Dashboard
            </div>
            <div className="flex space-x-2 flex-wrap">
              <button onClick={() => setActiveTab('Dashboard')} className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'Dashboard' ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-200'}`}>Dashboard</button>
              {jobs.map(job => (
                <button key={job.name} onClick={() => setActiveTab(job.name)} className="px-3 py-2 rounded-md text-sm font-medium text-white" style={{backgroundColor: activeTab === job.name ? job.color : '#6b7280'}}>{job.name}</button>
              ))}
              <button 
                onClick={() => setActiveTab('Personal')} 
                className="px-3 py-2 rounded-md text-sm font-medium text-white"
                style={{backgroundColor: activeTab === 'Personal' ? '#ec4899' : '#6b7280'}}
              >
                Personal
              </button>
            </div>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-8">
        {activeTab === 'Dashboard' && (
          <ProjectDashboard tasks={tasks} setTasks={setTasks} planDay={planDay} dailyPlan={dailyPlan} isPlanning={isPlanning} jobs={jobs} />
        )}
        {jobs.map(job => activeTab === job.name && (
          <JobSection key={job.name} job={job} updateJobState={updateJobState} />
        ))}
        {activeTab === 'Personal' && <PersonalGoalsSection goals={personalGoals} setGoals={setPersonalGoals} />}
      </main>
    </div>
  );
};

// Subtask Component
const TaskCard = ({ item, jobColor, tasks, setTasks, columnId }) => {
    const [newSubtask, setNewSubtask] = useState('');

    const handleAddSubtask = (taskId) => {
        if (newSubtask.trim() === '') return;
        const newTasks = { ...tasks };
        const task = newTasks[columnId].find(t => t.id === taskId);
        if (task) {
            task.subtasks.push({
                id: `sub-${new Date().getTime()}`,
                content: newSubtask,
                completed: false
            });
            setTasks(newTasks);
            setNewSubtask('');
        }
    };

    const handleToggleSubtask = (taskId, subtaskId) => {
        const newTasks = { ...tasks };
        const task = newTasks[columnId].find(t => t.id === taskId);
        if (task) {
            const subtask = task.subtasks.find(st => st.id === subtaskId);
            if (subtask) {
                subtask.completed = !subtask.completed;
                setTasks(newTasks);
            }
        }
    };

    return (
        <div className="bg-gray-50 p-3 rounded-md shadow-sm">
            <p className="text-gray-800 font-semibold">{item.content}</p>
            <span className="text-xs font-semibold px-2 py-1 rounded-full text-white mt-2 inline-block" style={{backgroundColor: jobColor}}>{item.job}</span>
            
            <div className="mt-4 space-y-2">
                {item.subtasks.map(subtask => (
                    <div key={subtask.id} className="flex items-center">
                        <input 
                            type="checkbox" 
                            checked={subtask.completed}
                            onChange={() => handleToggleSubtask(item.id, subtask.id)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label className={`ml-2 text-sm ${subtask.completed ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                            {subtask.content}
                        </label>
                    </div>
                ))}
            </div>

            <div className="mt-3 flex">
                <input 
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Add subtask..."
                    className="flex-grow text-sm p-1 border rounded-l-md"
                />
                <button onClick={() => handleAddSubtask(item.id)} className="bg-gray-200 text-xs px-2 rounded-r-md hover:bg-gray-300">+</button>
            </div>
        </div>
    );
};


// Project Dashboard Component
const ProjectDashboard = ({ tasks, setTasks, planDay, dailyPlan, isPlanning, jobs }) => {
    const [newTaskContent, setNewTaskContent] = useState('');
    const [selectedJob, setSelectedJob] = useState('Personal');
    const [draggedItem, setDraggedItem] = useState(null);

    const handleAddTask = () => {
        if (newTaskContent.trim() === '') return;
        const newId = `task-${new Date().getTime()}`;
        const newTasks = { ...tasks };
        newTasks['To Do'].unshift({ id: newId, content: newTaskContent, job: selectedJob, subtasks: [] });
        setTasks(newTasks);
        setNewTaskContent('');
    };

    const handleDragStart = (e, item, sourceColumnId) => {
        setDraggedItem({ item, sourceColumnId });
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, destColumnId) => {
        if (!draggedItem) return;

        const { item, sourceColumnId } = draggedItem;

        if (sourceColumnId === destColumnId) {
            setDraggedItem(null);
            return;
        }

        const sourceItems = tasks[sourceColumnId].filter(i => i.id !== item.id);
        const destItems = [...tasks[destColumnId], item];

        setTasks({
            ...tasks,
            [sourceColumnId]: sourceItems,
            [destColumnId]: destItems
        });

        setDraggedItem(null);
    };

  return (
    <div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Project & Goal Management</h1>
                <div className="mb-4 flex shadow-sm rounded-md">
                    <input 
                        type="text"
                        value={newTaskContent}
                        onChange={(e) => setNewTaskContent(e.target.value)}
                        placeholder="New task or goal..."
                        className="flex-grow p-2 border border-gray-300 rounded-l-md focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <select value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)} className="p-2 border-t border-b border-gray-300 bg-gray-50">
                        <option value="Personal">Personal</option>
                        {jobs.map(j => <option key={j.name} value={j.name}>{j.name}</option>)}
                    </select>
                    <button onClick={handleAddTask} className="bg-indigo-600 text-white px-4 py-2 rounded-r-md hover:bg-indigo-700">Add</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Object.entries(tasks).map(([columnId, column]) => (
                        <div
                            key={columnId}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, columnId)}
                            className="bg-white rounded-lg shadow p-4 transition-colors min-h-[200px]"
                        >
                            <h2 className="text-lg font-semibold text-gray-700 mb-4">{columnId}</h2>
                            <div className="space-y-4">
                                {column.map((item) => {
                                    const jobData = jobs.find(j => j.name === item.job);
                                    const jobColor = item.job === 'Personal' ? '#ec4899' : jobData?.color || '#6b7280';
                                    return (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, item, columnId)}
                                            style={{ borderLeft: `5px solid ${jobColor}`, opacity: draggedItem?.item.id === item.id ? 0.5 : 1 }}
                                            className="cursor-grab"
                                        >
                                            <TaskCard item={item} jobColor={jobColor} tasks={tasks} setTasks={setTasks} columnId={columnId} />
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Daily Planner</h1>
                <button onClick={planDay} disabled={isPlanning} className="bg-teal-500 text-white px-6 py-2 rounded-md hover:bg-teal-600 disabled:bg-teal-300 mb-4 shadow-sm">
                    {isPlanning ? 'Planning Your Day...' : 'Plan My Day'}
                </button>
                {isPlanning && <div className="text-center p-4">Loading...</div>}
                {dailyPlan && (
                  <div className="mt-6 p-4 border rounded-md bg-white shadow">
                    <h3 className="font-semibold text-lg mb-2">Today's Plan:</h3>
                    <div className="text-gray-700 whitespace-pre-wrap prose">{dailyPlan}</div>
                  </div>
                )}
            </div>
        </div>
    </div>
  );
};

// Job Section Component
const JobSection = ({ job, updateJobState }) => {
  const [localContext, setLocalContext] = useState(job.context);
  const [generatedContent, setGeneratedContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState(contentTemplates.GENERAL);
  const [promptData, setPromptData] = useState({});

  const handleSaveContext = () => {
      updateJobState(job.name, { context: localContext });
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
  };
  
  const handleSaveToHistory = (fullPrompt) => {
    const newHistory = [...job.history, { prompt: fullPrompt, response: generatedContent }];
    updateJobState(job.name, { history: newHistory });
    setGeneratedContent('');
    setPromptData({});
  };

  const generateContent = async () => {
    setIsLoading(true);
    setGeneratedContent('');
    
    let finalPrompt = '';
    if (activeTemplate === contentTemplates.GENERAL) {
        finalPrompt = promptData.generalPrompt || '';
    } else if (activeTemplate === contentTemplates.SEO_BLOG) {
        finalPrompt = `Write a blog post optimized for the keyword "${promptData.keyword}". 
        The topic is "${promptData.topic}".
        The target audience is ${promptData.audience}.
        Ensure the keyword is in the title, headings, and throughout the text naturally.
        Cover these key points: ${promptData.points}.`;
    } else if (activeTemplate === contentTemplates.SOCIAL_MEDIA) {
        finalPrompt = `Create a social media post for ${promptData.platform}.
        The tone should be ${promptData.tone}.
        The key message is: "${promptData.message}".
        Include the following call to action: "${promptData.cta}".
        Please add relevant hashtags.`;
    } else if (activeTemplate === contentTemplates.EMAIL) {
        finalPrompt = `Write an email to a ${promptData.recipient}.
        The subject line should be "${promptData.subject}".
        The tone should be ${promptData.tone}.
        Cover these key points: ${promptData.points}.`;
    }

    const fullPromptForAI = `You are an AI assistant for my role at ${job.name}.
    
    **My Instructions & Brand Voice:**
    ${localContext}

    **Past Work (for reference):**
    ${job.history.map(h => `PROMPT: ${h.prompt}\nRESPONSE: ${h.response}`).join('\n---\n')}

    Based on all the above information, please fulfill this request: "${finalPrompt}"
    `;

    let chatHistory = [{ role: "user", parts: [{ text: fullPromptForAI }] }];
    const payload = { contents: chatHistory };
    const apiKey = ""; // Leave as is
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (result.candidates && result.candidates.length > 0 &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts.length > 0) {
            const text = result.candidates[0].content.parts[0].text;
            setGeneratedContent(text);
        } else {
            setGeneratedContent('Error: Could not generate content.');
        }
    } catch (error) {
        setGeneratedContent('Error: Could not generate content.');
    } finally {
        setIsLoading(false);
    }
  };
  
  const handlePromptDataChange = (field, value) => {
      setPromptData(prev => ({...prev, [field]: value}));
  }

  const renderTemplateFields = () => {
      switch(activeTemplate) {
          case contentTemplates.SEO_BLOG:
              return (
                  <div className="space-y-4">
                      <input type="text" placeholder="Main Keyword" value={promptData.keyword || ''} onChange={e => handlePromptDataChange('keyword', e.target.value)} className="w-full p-2 border rounded"/>
                      <input type="text" placeholder="Blog Post Topic" value={promptData.topic || ''} onChange={e => handlePromptDataChange('topic', e.target.value)} className="w-full p-2 border rounded"/>
                      <input type="text" placeholder="Target Audience" value={promptData.audience || ''} onChange={e => handlePromptDataChange('audience', e.target.value)} className="w-full p-2 border rounded"/>
                      <textarea placeholder="Key Talking Points (one per line)" value={promptData.points || ''} onChange={e => handlePromptDataChange('points', e.target.value)} className="w-full p-2 border rounded h-24"/>
                  </div>
              );
          case contentTemplates.SOCIAL_MEDIA:
              return (
                  <div className="space-y-4">
                      <select value={promptData.platform || ''} onChange={e => handlePromptDataChange('platform', e.target.value)} className="w-full p-2 border rounded bg-white">
                          <option value="" disabled>Select Platform...</option>
                          <option value="LinkedIn">LinkedIn</option>
                          <option value="Twitter">Twitter</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Instagram">Instagram</option>
                      </select>
                      <input type="text" placeholder="Tone (e.g., Professional, Witty)" value={promptData.tone || ''} onChange={e => handlePromptDataChange('tone', e.target.value)} className="w-full p-2 border rounded"/>
                      <textarea placeholder="Key Message" value={promptData.message || ''} onChange={e => handlePromptDataChange('message', e.target.value)} className="w-full p-2 border rounded h-24"/>
                      <input type="text" placeholder="Call to Action (e.g., 'Learn more at...') " value={promptData.cta || ''} onChange={e => handlePromptDataChange('cta', e.target.value)} className="w-full p-2 border rounded"/>
                  </div>
              );
          case contentTemplates.EMAIL:
              return (
                  <div className="space-y-4">
                      <input type="text" placeholder="Recipient (e.g. Client, Prospect)" value={promptData.recipient || ''} onChange={e => handlePromptDataChange('recipient', e.target.value)} className="w-full p-2 border rounded"/>
                      <input type="text" placeholder="Subject Line" value={promptData.subject || ''} onChange={e => handlePromptDataChange('subject', e.target.value)} className="w-full p-2 border rounded"/>
                      <input type="text" placeholder="Desired Tone (e.g. Formal, Friendly)" value={promptData.tone || ''} onChange={e => handlePromptDataChange('tone', e.target.value)} className="w-full p-2 border rounded"/>
                      <textarea placeholder="Key Points to Cover (one per line)" value={promptData.points || ''} onChange={e => handlePromptDataChange('points', e.target.value)} className="w-full p-2 border rounded h-24"/>
                  </div>
              );
          case contentTemplates.GENERAL:
          default:
              return (
                  <textarea
                      value={promptData.generalPrompt || ''}
                      onChange={e => handlePromptDataChange('generalPrompt', e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-md h-32 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter your writing prompt..."
                  />
              );
      }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{job.name} - AI Writing Assistant</h2>
            
            <div className="mb-6 relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Context & Brand Voice</label>
                <textarea
                    value={localContext}
                    onChange={(e) => setLocalContext(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md h-40 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter key information, brand voice, target audience, etc."
                />
                <button onClick={handleSaveContext} className="mt-2 bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Save Context</button>
                {showNotification && <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-2 py-1 rounded-full transition-opacity duration-300">Saved!</div>}
            </div>

            <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Content Template</label>
                <select value={activeTemplate} onChange={e => { setActiveTemplate(e.target.value); setPromptData({}); }} className="w-full p-2 border rounded-md bg-white">
                    <option value={contentTemplates.GENERAL}>General Prompt</option>
                    <option value={contentTemplates.SEO_BLOG}>SEO Blog Post</option>
                    <option value={contentTemplates.SOCIAL_MEDIA}>Social Media Post</option>
                    <option value={contentTemplates.EMAIL}>Email</option>
                </select>
                
                <div className="mt-4 p-4 border rounded-md bg-gray-50">{renderTemplateFields()}</div>
                
                <button
                    onClick={generateContent}
                    disabled={isLoading}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300"
                >
                    {isLoading ? 'Generating...' : 'Generate Content'}
                </button>
                {generatedContent && (
                    <div className="mt-6 p-4 border rounded-md bg-gray-50">
                        <h3 className="font-semibold text-lg mb-2">Generated Content:</h3>
                        <div className="text-gray-700 whitespace-pre-wrap prose">{generatedContent}</div>
                        <button onClick={() => handleSaveToHistory(promptData)} className="mt-4 bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600">Save to History & Clear</button>
                    </div>
                )}
            </div>
        </div>
        <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Content History</h3>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                {job.history.length > 0 ? job.history.map((item, index) => (
                    <details key={index} className="bg-gray-50 p-3 rounded-md border">
                        <summary className="font-semibold cursor-pointer">Content from {new Date().toLocaleDateString()}</summary>
                        <div className="mt-2 pt-2 border-t prose prose-sm text-gray-600 whitespace-pre-wrap">{item.response}</div>
                    </details>
                )).reverse() : <p className="text-gray-500">No history yet.</p>}
            </div>
        </div>
    </div>
  );
};

// Personal Goals Component
const PersonalGoalsSection = ({ goals, setGoals }) => {
    const [newGoal, setNewGoal] = useState('');

    const handleAddGoal = () => {
        if (newGoal.trim() === '') return;
        const newId = new Date().getTime();
        setGoals([...goals, {id: newId, goal: newGoal}]);
        setNewGoal('');
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Personal Goals</h2>
            <div className="mb-4 flex">
                <input 
                    type="text"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="New personal goal..."
                    className="flex-grow p-2 border rounded-l-md"
                />
                <button onClick={handleAddGoal} className="bg-pink-500 text-white px-4 py-2 rounded-r-md hover:bg-pink-600">Add Goal</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {goals.map(goal => (
                    <div key={goal.id} className="bg-pink-100 p-4 rounded-md text-center shadow-sm">
                        <p className="font-semibold text-pink-800">{goal.goal}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};


export default App;
