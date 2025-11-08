export type Request = {
    id: string;
    type: string;
    title: string;
    description: string;
    status: 'pending' | 'approved' | 'rejected';
    dateSubmitted: string;
    submittedBy: string;
    approver?: string;
    dateProcessed?: string;
};

const requests: Request[] = [
    {
        id: "1",
        type: "expense",
        title: "درخواست هزینه سفر",
        description: "هزینه‌های سفر کاری به تهران",
        status: "approved",
        dateSubmitted: "2023-04-01",
        submittedBy: "user123",
        approver: "manager456",
        dateProcessed: "2023-04-03"
    },
    {
        id: "2",
        type: "leave",
        title: "درخواست مرخصی",
        description: "درخواست مرخصی استحقاقی",
        status: "pending",
        dateSubmitted: "2023-04-05",
        submittedBy: "user789"
    }
];

export const getRequests = (): Request[] => {
    return requests;
};

export const getRequestById = (id: string): Request | undefined => {
    return requests.find(request => request.id === id);
};