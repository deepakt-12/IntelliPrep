import React, { useMemo } from 'react';

function RoadmapCard({ resume }) {
  // Generate learning roadmap phases based on resume score and text
  const roadmapPhases = useMemo(() => {
    const defaultPhases = [
      {
        phase: 'Phase 1',
        title: 'Core Fundamentals & Syntax',
        duration: 'Weeks 1-3',
        description: 'Address syntax knowledge, algorithms, and data structure gaps (arrays, trees, graphs).',
        completed: true,
        tasks: ['Master common sorting & searching algorithms', 'Review object-oriented design principles', 'Complete 15 basic practice challenges']
      },
      {
        phase: 'Phase 2',
        title: 'Advanced System & Architecture',
        duration: 'Weeks 4-6',
        description: 'Focus on database optimization, indexing, and high-performance server structures.',
        completed: false,
        tasks: ['Learn database scaling (indexing, caching)', 'Build a full-stack project with clean REST APIs', 'Learn Docker containerization fundamentals']
      },
      {
        phase: 'Phase 3',
        title: 'Interview Strategy & Mock Prep',
        duration: 'Weeks 7-8',
        description: 'Practice behaviors, system design patterns, and mock interviews.',
        completed: false,
        tasks: ['Prepare behavioral answers (STAR methodology)', 'Complete 3 full-length timed mock tests', 'Review microservice and load balancer design patterns']
      }
    ];

    if (!resume) return defaultPhases;

    // Adapt durations or titles slightly depending on resume score
    const score = resume.score || 70;
    if (score > 85) {
      // High score means fast track, jump straight to advanced architectures
      return [
        {
          phase: 'Phase 1',
          title: 'System Design & High Availability',
          duration: 'Weeks 1-2',
          description: 'Focus on distributed systems, message queues (Kafka, RabbitMQ), and advanced scaling.',
          completed: true,
          tasks: ['Implement Redis caching layer', 'Design load balancing mechanisms', 'Study microservices authentication (OAuth/JWT)']
        },
        {
          phase: 'Phase 2',
          title: 'DevOps & Pipeline Automation',
          duration: 'Weeks 3-4',
          description: 'Establish CI/CD pipelines, cloud orchestration, and performance monitoring.',
          completed: false,
          tasks: ['Create automated GitHub Actions test pipelines', 'Deploy application using Kubernetes/Helm', 'Set up Prometheus & Grafana monitoring dashboards']
        },
        {
          phase: 'Phase 3',
          title: 'Senior Portfolio Review',
          duration: 'Weeks 5-6',
          description: 'Refine mock architecture case studies and complete executive leadership reviews.',
          completed: false,
          tasks: ['Present full system design to mentor', 'Tune query performance on live dataset', 'Conduct 2 peer review system drills']
        }
      ];
    }
    
    return defaultPhases;
  }, [resume]);

  return (
    <div className="panel-card" style={{ marginBottom: '24px' }}>
      <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Personalized Preparation Roadmap</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative', paddingLeft: '16px' }}>
        {/* Timeline vertical bar */}
        <div style={{
          position: 'absolute',
          left: '7px',
          top: '8px',
          bottom: '8px',
          width: '2px',
          background: 'linear-gradient(to bottom, var(--success) 0%, var(--primary) 50%, rgba(255,255,255,0.05) 100%)'
        }}></div>

        {roadmapPhases.map((phase, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '16px', position: 'relative' }}>
            {/* Circle Node */}
            <div style={{
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              background: phase.completed ? 'var(--success)' : '#0b0f19',
              border: `2px solid ${phase.completed ? 'var(--success)' : 'var(--primary)'}`,
              position: 'absolute',
              left: '-23px',
              top: '4px',
              zIndex: 2,
              boxShadow: phase.completed ? '0 0 8px var(--success)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {phase.completed && <span style={{ color: '#fff', fontSize: '8px', fontWeight: 'bold' }}>✓</span>}
            </div>

            {/* Content Card */}
            <div style={{
              flex: 1,
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--card-border)',
              borderRadius: 'var(--border-radius-md)',
              padding: '16px',
              transition: 'var(--transition-smooth)'
            }}
            className="roadmap-phase-card"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: phase.completed ? 'var(--success)' : 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {phase.phase} • {phase.duration}
                </span>
                {phase.completed ? (
                  <span style={{ fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>Completed</span>
                ) : (
                  <span style={{ fontSize: '0.7rem', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>In Progress</span>
                )}
              </div>

              <h3 style={{ fontSize: '1rem', color: '#fff', fontWeight: '600', marginBottom: '6px' }}>{phase.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.4' }}>{phase.description}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {phase.tasks.map((task, tIdx) => (
                  <div key={tIdx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.8rem' }}>
                    <span style={{ color: phase.completed ? 'var(--success)' : 'var(--primary)' }}>•</span>
                    <span style={{ color: 'var(--text-muted)' }}>{task}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RoadmapCard;
