import axios from 'axios';

// Mock API responses based on spec
export const ingestRepo = async (repoUrl: string) => {
  // Simulate backend ingestion
  await new Promise(resolve => setTimeout(resolve, 5000));
  return {
    repo_id: repoUrl.split('/').pop() || 'repo',
    chunks_indexed: 1240,
    health_score: 73,
    critical_issues_count: 3
  };
};

export const getHealthReport = async (repoId: string) => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return {
    score: 73,
    subScores: {
      security: 65,
      quality: 78,
      maintainability: 82,
      testCoverage: 45
    },
    issues: [
      {
        id: '1',
        severity: 'critical',
        title: 'Hardcoded secret key detected',
        path: '/src/auth.py',
        line: 42,
        description: 'A sensitive API key was found hardcoded in the authentication module. This poses a severe security risk if the repository is public.'
      },
      {
        id: '2',
        severity: 'critical',
        title: 'SQL Injection vulnerability',
        path: '/src/db.py',
        line: 115,
        description: 'User input is directly concatenated into a SQL query without sanitization. This allows attackers to execute arbitrary database commands.'
      },
      {
        id: '3',
        severity: 'warning',
        title: 'High cyclomatic complexity',
        path: '/src/utils.py',
        line: 204,
        description: 'The process_data function has a complexity score of 25, making it difficult to test and maintain.'
      },
      {
        id: '4',
        severity: 'info',
        title: 'Missing docstrings',
        path: '/src/main.py',
        line: 1,
        description: 'Several public functions in the main module lack documentation strings.'
      }
    ]
  };
};

export const sendMessage = async (repoId: string, message: string, history: any[]) => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  return {
    reply: `Based on my analysis of the ${repoId} codebase, I can tell you that the entry point is likely in \`main.py\`. I've also found some potential issues in the authentication flow that you might want to look at.`,
    files_referenced: ['/src/main.py', '/src/auth.py']
  };
};

export const runEvals = async (repoId: string, question: string) => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  const passed = Math.random() > 0.3;
  return {
    answer: `The ${repoId} project uses a microservices architecture with a focus on high availability.`,
    passed,
    score: passed ? Math.floor(Math.random() * 15) + 85 : Math.floor(Math.random() * 25) + 40,
    reason: passed ? 'Cited correct file path and architecture pattern.' : 'Answer too generic or missed key dependency.'
  };
};
