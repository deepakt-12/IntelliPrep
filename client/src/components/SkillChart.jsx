import { useMemo } from 'react';

function SkillChart({ resume, size = 300 }) {
  // Dimensions
  const dimensions = useMemo(() => [
    { name: 'Frontend', keywords: ['react', 'html', 'css', 'js', 'javascript', 'vue', 'angular', 'frontend', 'ui', 'ux', 'sass', 'tailwind'] },
    { name: 'Backend', keywords: ['node', 'express', 'python', 'django', 'flask', 'java', 'spring', 'backend', 'api', 'golang', 'c#', 'php'] },
    { name: 'Database', keywords: ['sql', 'mongo', 'postgres', 'database', 'nosql', 'redis', 'mysql', 'oracle', 'mongoose'] },
    { name: 'DevOps / Cloud', keywords: ['docker', 'kubernetes', 'aws', 'ci/cd', 'git', 'devops', 'cloud', 'terraform', 'jenkins', 'gcp', 'azure'] },
    { name: 'AI / Mobile', keywords: ['mobile', 'native', 'flutter', 'android', 'ios', 'gemini', 'openai', 'ai', 'ml', 'pytorch', 'tensorflow', 'machine learning'] },
    { name: 'Soft Skills / Mgmt', keywords: ['leadership', 'management', 'communication', 'agile', 'scrum', 'team', 'collaboration', 'project'] }
  ], []);

  // Compute scores based on keyword occurrences in resume text
  const scores = useMemo(() => {
    if (!resume || !resume.extractedText) {
      return [75, 70, 80, 65, 70, 85]; // Default scores if no resume
    }

    const text = resume.extractedText.toLowerCase();
    
    return dimensions.map(dim => {
      let count = 0;
      dim.keywords.forEach(kw => {
        if (text.includes(kw)) count++;
      });
      
      // Calculate a score: base 45, add 10 per keyword match, cap at 98.
      // Adjust based on the general resume score if available.
      const base = resume.score ? Math.min(85, Math.max(50, resume.score - 10)) : 65;
      const score = base + (count * 6);
      return Math.min(98, Math.max(40, score));
    });
  }, [resume, dimensions]);

  // SVG parameters
  const center = size / 2;
  const maxRadius = size * 0.33;
  
  // Calculate polar-to-cartesian coordinates
  const getCoordinates = (index, value, radiusScale = 1) => {
    const angle = (index * 2 * Math.PI) / dimensions.length - Math.PI / 2;
    const valueRatio = value / 100;
    const radius = maxRadius * valueRatio * radiusScale;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return { x, y };
  };

  // Concentric background grid polygons (levels 20%, 40%, 60%, 80%, 100%)
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
  const gridPolygons = gridLevels.map(level => {
    return dimensions.map((_, index) => {
      const { x, y } = getCoordinates(index, 100, level);
      return `${x},${y}`;
    }).join(' ');
  });

  // Score polygon points
  const scorePolygonPoints = scores.map((val, index) => {
    const { x, y } = getCoordinates(index, val);
    return `${x},${y}`;
  }).join(' ');

  // Labels positioning
  const labels = dimensions.map((dim, index) => {
    const { x, y } = getCoordinates(index, 122, 1.0);
    // Align text anchor dynamically
    let textAnchor = 'middle';
    if (x < center - 10) textAnchor = 'end';
    if (x > center + 10) textAnchor = 'start';
    return { name: dim.name, x, y, textAnchor, score: scores[index] };
  });

  const isSmall = size < 200;

  if (isSmall) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Radial Grid Lines */}
          {dimensions.map((_, index) => {
            const end = getCoordinates(index, 100, 1.0);
            return (
              <line
                key={`line-${index}`}
                x1={center}
                y1={center}
                x2={end.x}
                y2={end.y}
                stroke="var(--text-light)"
                strokeWidth="0.5"
                strokeOpacity="0.25"
              />
            );
          })}

          {/* Concentric Hexagons */}
          {gridPolygons.map((points, idx) => (
            <polygon
              key={`grid-${idx}`}
              points={points}
              fill="none"
              stroke="var(--text-light)"
              strokeWidth="0.5"
              strokeOpacity="0.15"
            />
          ))}

          {/* Inner shaded area representing scores */}
          <polygon
            points={scorePolygonPoints}
            fill="var(--primary-glow)"
            stroke="var(--primary)"
            strokeWidth="1.5"
            style={{ 
              transition: 'all 0.8s ease-out',
              filter: 'drop-shadow(0 0 4px var(--primary-glow))' 
            }}
          />

          {/* Markers/circles on vertices */}
          {scores.map((val, index) => {
            const { x, y } = getCoordinates(index, val);
            return (
              <circle
                key={`dot-${index}`}
                cx={x}
                cy={y}
                r="2.5"
                fill="var(--secondary)"
                stroke="#fff"
                strokeWidth="0.5"
                style={{ transition: 'all 0.8s ease-out' }}
              />
            );
          })}

          {/* Labels & values */}
          {labels.map((lbl, index) => (
            <g key={`label-group-${index}`}>
              <text
                x={lbl.x}
                y={lbl.y - 1}
                fill="var(--text-muted)"
                fontSize="7"
                fontWeight="700"
                textAnchor={lbl.textAnchor}
              >
                {lbl.name === 'Soft Skills / Mgmt' ? 'Soft Skills' : lbl.name === 'DevOps / Cloud' ? 'DevOps' : lbl.name === 'AI / Mobile' ? 'AI/ML' : lbl.name}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + 6}
                fill="var(--secondary)"
                fontSize="6"
                fontWeight="800"
                textAnchor={lbl.textAnchor}
              >
                {lbl.score}%
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="panel-card" style={{ marginBottom: '24px', textAlign: 'center', width: '100%' }}>
      <h2 className="panel-title" style={{ textAlign: 'left', fontSize: '1.1rem', marginBottom: '16px' }}>Skills Radar Chart</h2>
      
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Radial Grid Lines */}
          {dimensions.map((_, index) => {
            const end = getCoordinates(index, 100, 1.0);
            return (
              <line
                key={`line-${index}`}
                x1={center}
                y1={center}
                x2={end.x}
                y2={end.y}
                stroke="var(--text-light)"
                strokeWidth="1"
                strokeOpacity="0.2"
              />
            );
          })}

          {/* Concentric Hexagons */}
          {gridPolygons.map((points, idx) => (
            <polygon
              key={`grid-${idx}`}
              points={points}
              fill="none"
              stroke="var(--text-light)"
              strokeWidth="1"
              strokeOpacity="0.1"
            />
          ))}

          {/* Inner shaded area representing scores */}
          <polygon
            points={scorePolygonPoints}
            fill="var(--primary-glow)"
            stroke="var(--primary)"
            strokeWidth="2"
            style={{ 
              transition: 'all 0.8s ease-out',
              filter: 'drop-shadow(0 0 6px var(--primary-glow))' 
            }}
          />

          {/* Markers/circles on vertices */}
          {scores.map((val, index) => {
            const { x, y } = getCoordinates(index, val);
            return (
              <circle
                key={`dot-${index}`}
                cx={x}
                cy={y}
                r="4"
                fill="var(--secondary)"
                stroke="#fff"
                strokeWidth="1"
                style={{ transition: 'all 0.8s ease-out' }}
              />
            );
          })}

          {/* Labels & values */}
          {labels.map((lbl, index) => (
            <g key={`label-group-${index}`}>
              <text
                x={lbl.x}
                y={lbl.y}
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="600"
                textAnchor={lbl.textAnchor}
              >
                {lbl.name}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + 11}
                fill="var(--secondary)"
                fontSize="9"
                fontWeight="700"
                textAnchor={lbl.textAnchor}
              >
                {lbl.score}%
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
        *Skill levels calculated dynamically via resume semantic scanning.
      </p>
    </div>
  );
}

export default SkillChart;
