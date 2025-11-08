import React from 'react';

interface Step {
    id: string;
    title: string;
    description?: string;
    status: 'completed' | 'current' | 'upcoming';
    assignee?: string;
    completedAt?: string;
}

interface ProcessStepperProps {
    steps: Step[];
    orientation?: 'horizontal' | 'vertical';
    size?: 'small' | 'medium' | 'large';
}

const getStepColor = (status: Step['status']) => {
    switch (status) {
        case 'completed':
            return {
                line: 'bg-green-500',
                circle: 'bg-green-500',
                text: 'text-green-500'
            };
        case 'current':
            return {
                line: 'bg-blue-500',
                circle: 'bg-blue-500',
                text: 'text-blue-500'
            };
        default:
            return {
                line: 'bg-gray-300',
                circle: 'bg-gray-300',
                text: 'text-gray-500'
            };
    }
};

const getStepSize = (size: ProcessStepperProps['size'] = 'medium') => {
    switch (size) {
        case 'small':
            return {
                circle: 'w-6 h-6',
                line: 'h-0.5',
                text: 'text-sm',
                spacing: 'space-y-1'
            };
        case 'large':
            return {
                circle: 'w-10 h-10',
                line: 'h-1',
                text: 'text-lg',
                spacing: 'space-y-3'
            };
        default:
            return {
                circle: 'w-8 h-8',
                line: 'h-0.5',
                text: 'text-base',
                spacing: 'space-y-2'
            };
    }
};

const ProcessStepper: React.FC<ProcessStepperProps> = ({
    steps,
    orientation = 'horizontal',
    size = 'medium'
}) => {
    const sizeClasses = getStepSize(size);

    const renderStepContent = (step: Step, isLast: boolean) => {
        const colors = getStepColor(step.status);
        
        return (
            <div
                key={step.id}
                className={`flex ${orientation === 'horizontal' ? 'flex-col items-center' : 'items-start'}`}
            >
                <div className="relative flex items-center">
                    <div
                        className={`${sizeClasses.circle} rounded-full flex items-center justify-center ${colors.circle} text-white`}
                    >
                        {step.status === 'completed' ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        ) : (
                            <span className="text-sm">{steps.indexOf(step) + 1}</span>
                        )}
                    </div>
                    {!isLast && (
                        <div
                            className={`${colors.line} ${
                                orientation === 'horizontal'
                                    ? `w-full absolute left-1/2 top-1/2 transform -translate-y-1/2`
                                    : `w-0.5 h-full absolute top-full left-1/2 transform -translate-x-1/2`
                            }`}
                        />
                    )}
                </div>
                <div
                    className={`${sizeClasses.spacing} ${
                        orientation === 'horizontal' ? 'text-center mt-3' : 'mr-4'
                    }`}
                >
                    <h3 className={`${sizeClasses.text} font-medium ${colors.text}`}>{step.title}</h3>
                    {step.description && (
                        <p className="text-sm text-gray-500">{step.description}</p>
                    )}
                    {step.assignee && (
                        <p className="text-xs text-gray-400">
                            {step.status === 'completed' ? 'تکمیل شده توسط' : 'در دست اقدام'}: {step.assignee}
                        </p>
                    )}
                    {step.completedAt && (
                        <p className="text-xs text-gray-400">
                            تکمیل شده در {step.completedAt}
                        </p>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div
            className={`flex ${
                orientation === 'horizontal'
                    ? 'flex-row justify-between items-center w-full'
                    : 'flex-col space-y-8'
            }`}
        >
            {steps.map((step, index) => renderStepContent(step, index === steps.length - 1))}
        </div>
    );
};

export default ProcessStepper;