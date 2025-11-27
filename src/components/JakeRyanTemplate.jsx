import React from 'react';
import './JakeRyanTemplate.css';

const JakeRyanTemplate = ({ resumeData }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="jake-ryan-resume">
      {/* Header */}
      <div className="jr-header">
        <h1 className="jr-name">{resumeData.personalInfo?.fullName || 'Your Name'}</h1>
        <div className="jr-contact">
          {resumeData.personalInfo?.phone && <span>{resumeData.personalInfo.phone}</span>}
          {resumeData.personalInfo?.email && (
            <>
              <span className="separator">|</span>
              <span>{resumeData.personalInfo.email}</span>
            </>
          )}
          {resumeData.personalInfo?.linkedin && (
            <>
              <span className="separator">|</span>
              <a href={resumeData.personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
                {resumeData.personalInfo.linkedin.replace('https://', '').replace('http://', '')}
              </a>
            </>
          )}
          {resumeData.personalInfo?.website && (
            <>
              <span className="separator">|</span>
              <a href={resumeData.personalInfo.website} target="_blank" rel="noopener noreferrer">
                {resumeData.personalInfo.website.replace('https://', '').replace('http://', '')}
              </a>
            </>
          )}
        </div>
      </div>

      {/* Education */}
      {resumeData.education && resumeData.education.length > 0 && (
        <div className="jr-section">
          <h2 className="jr-section-title">EDUCATION</h2>
          <div className="jr-section-line"></div>
          {resumeData.education.map((edu, index) => (
            <div key={index} className="jr-education-item">
              <div className="jr-item-header">
                <div className="jr-item-left">
                  <strong>{edu.institution}</strong>
                  {edu.degree && edu.field && (
                    <div className="jr-item-subtitle">
                      <em>{edu.degree} in {edu.field}</em>
                      {edu.gpa && <span>, Minor in {edu.gpa}</span>}
                    </div>
                  )}
                </div>
                <div className="jr-item-right">
                  {edu.startDate && edu.endDate && (
                    <span>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Experience */}
      {resumeData.experience && resumeData.experience.length > 0 && (
        <div className="jr-section">
          <h2 className="jr-section-title">EXPERIENCE</h2>
          <div className="jr-section-line"></div>
          {resumeData.experience.map((exp, index) => (
            <div key={index} className="jr-experience-item">
              <div className="jr-item-header">
                <div className="jr-item-left">
                  <strong>{exp.position}</strong>
                  <div className="jr-item-subtitle">
                    <em>{exp.company}</em>
                  </div>
                </div>
                <div className="jr-item-right">
                  {exp.startDate && (
                    <span>
                      {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                    </span>
                  )}
                </div>
              </div>
              {exp.description && (
                <ul className="jr-bullet-list">
                  {exp.description.split('\n').filter(line => line.trim()).map((line, idx) => (
                    <li key={idx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {resumeData.projects && resumeData.projects.length > 0 && (
        <div className="jr-section">
          <h2 className="jr-section-title">PROJECTS</h2>
          <div className="jr-section-line"></div>
          {resumeData.projects.map((project, index) => (
            <div key={index} className="jr-project-item">
              <div className="jr-item-header">
                <div className="jr-item-left">
                  <strong>{project.name}</strong>
                  {project.technologies && (
                    <span className="jr-technologies"> | <em>{project.technologies}</em></span>
                  )}
                </div>
                <div className="jr-item-right">
                  {project.link && (
                    <a href={project.link} target="_blank" rel="noopener noreferrer">
                      {formatDate(project.startDate) || 'Link'}
                    </a>
                  )}
                </div>
              </div>
              {project.description && (
                <ul className="jr-bullet-list">
                  {project.description.split('\n').filter(line => line.trim()).map((line, idx) => (
                    <li key={idx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Technical Skills */}
      {resumeData.skills && resumeData.skills.length > 0 && (
        <div className="jr-section">
          <h2 className="jr-section-title">TECHNICAL SKILLS</h2>
          <div className="jr-section-line"></div>
          <div className="jr-skills">
            {resumeData.skills.map((skill, index) => (
              <div key={index} className="jr-skill-category">
                <strong>{skill.category || 'Skills'}:</strong> {skill.items}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary (if exists, place at top after header) */}
      {resumeData.summary && (
        <div className="jr-section jr-summary">
          <p>{resumeData.summary}</p>
        </div>
      )}
    </div>
  );
};

export default JakeRyanTemplate;
