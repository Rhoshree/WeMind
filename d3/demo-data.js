// Demo data for WeMind platform
// This file demonstrates how the platform would work with real threat detection data

const demoThreats = [
    {
        id: 1,
        type: 'impersonation',
        severity: 'high',
        platform: 'Twitter',
        target: 'Tech Company CEO',
        description: 'Fake account impersonating major tech company executive',
        details: 'Account @TechCEO_Fake created with similar profile picture and bio. Attempting to solicit investment information from followers.',
        detectionTime: '2024-01-15T10:30:00Z',
        views: 1250,
        riskScore: 85,
        status: 'active',
        actions: ['Account reported', 'Legal team notified', 'Monitoring continued']
    },
    {
        id: 2,
        type: 'misinformation',
        severity: 'medium',
        platform: 'Facebook',
        target: 'Financial Markets',
        description: 'False information about stock market crash',
        details: 'Viral post claiming major stock market crash with manipulated charts and fake news sources.',
        detectionTime: '2024-01-15T08:15:00Z',
        views: 5800,
        riskScore: 65,
        status: 'investigating',
        actions: ['Fact-checking initiated', 'Social media team alerted', 'Counter-messaging prepared']
    },
    {
        id: 3,
        type: 'deepfake',
        severity: 'critical',
        platform: 'YouTube',
        target: 'Political Figure',
        description: 'AI-generated video with political figure making false statements',
        details: 'Manipulated video showing political figure making inflammatory remarks. Video has been shared across multiple platforms.',
        detectionTime: '2024-01-14T16:45:00Z',
        views: 12300,
        riskScore: 95,
        status: 'contained',
        actions: ['Video removed from platforms', 'Legal action initiated', 'Public statement issued']
    },
    {
        id: 4,
        type: 'impersonation',
        severity: 'medium',
        platform: 'LinkedIn',
        target: 'Government Official',
        description: 'Fake professional profile of government official',
        details: 'Suspicious LinkedIn profile claiming to be government official, requesting sensitive information from business contacts.',
        detectionTime: '2024-01-14T14:20:00Z',
        views: 890,
        riskScore: 70,
        status: 'monitoring',
        actions: ['Profile reported', 'Security team notified', 'Employee training scheduled']
    },
    {
        id: 5,
        type: 'misinformation',
        severity: 'low',
        platform: 'Instagram',
        target: 'Health Information',
        description: 'False health claims about miracle cures',
        details: 'Instagram post promoting unproven health treatments with misleading before/after photos.',
        detectionTime: '2024-01-14T11:30:00Z',
        views: 2100,
        riskScore: 45,
        status: 'resolved',
        actions: ['Post flagged', 'Health authorities notified', 'Educational content posted']
    }
];

const demoAnalytics = {
    totalThreats: 156,
    threatsThisMonth: 23,
    threatsThisWeek: 8,
    averageResponseTime: '2.3 hours',
    platforms: {
        'Twitter': 45,
        'Facebook': 38,
        'Instagram': 28,
        'LinkedIn': 22,
        'YouTube': 15,
        'Other': 8
    },
    threatTypes: {
        'impersonation': 52,
        'misinformation': 48,
        'deepfake': 31,
        'phishing': 18,
        'other': 7
    },
    severityDistribution: {
        'critical': 12,
        'high': 34,
        'medium': 67,
        'low': 43
    }
};

const demoUsers = [
    {
        id: 1,
        email: 'admin@truthguard.com',
        password: 'admin123',
        type: 'admin',
        name: 'Admin User',
        role: 'System Administrator',
        permissions: ['all'],
        lastLogin: '2024-01-15T10:00:00Z',
        status: 'active'
    },
    {
        id: 2,
        email: 'user@truthguard.com',
        password: 'user123',
        type: 'user',
        name: 'Regular User',
        role: 'Security Analyst',
        permissions: ['view', 'report'],
        lastLogin: '2024-01-15T09:30:00Z',
        status: 'active'
    },
    {
        id: 3,
        email: 'analyst@truthguard.com',
        password: 'analyst123',
        type: 'user',
        name: 'Security Analyst',
        role: 'Threat Intelligence Analyst',
        permissions: ['view', 'report', 'analyze'],
        lastLogin: '2024-01-15T08:45:00Z',
        status: 'active'
    }
];

const demoNotifications = [
    {
        id: 1,
        type: 'alert',
        title: 'New Critical Threat Detected',
        message: 'Deepfake video detected targeting political figure. Immediate action required.',
        timestamp: '2024-01-15T10:30:00Z',
        read: false,
        priority: 'high'
    },
    {
        id: 2,
        type: 'update',
        title: 'Threat Status Updated',
        message: 'Impersonation attempt on LinkedIn has been contained.',
        timestamp: '2024-01-15T09:15:00Z',
        read: true,
        priority: 'medium'
    },
    {
        id: 3,
        type: 'report',
        title: 'Weekly Threat Report',
        message: 'Weekly threat analysis report is ready for review.',
        timestamp: '2024-01-15T08:00:00Z',
        read: false,
        priority: 'low'
    }
];

// Export demo data for use in the application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        demoThreats,
        demoAnalytics,
        demoUsers,
        demoNotifications
    };
} else {
    // For browser use
    window.demoData = {
        demoThreats,
        demoAnalytics,
        demoUsers,
        demoNotifications
    };
}

console.log('Demo data loaded successfully!');
console.log('Available data:', Object.keys(window.demoData || {}));
