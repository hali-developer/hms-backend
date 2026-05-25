export declare class WorkflowStateDto {
    name: string;
    code: string;
    stateType?: 'initial' | 'intermediate' | 'final';
}
export declare class WorkflowTransitionDto {
    name: string;
    code: string;
    fromStateCode: string;
    toStateCode: string;
    requiredPermission?: string;
    autoTransition?: boolean;
}
export declare class CreateWorkflowDto {
    name: string;
    code: string;
    module: string;
    description?: string;
    initialState: string;
    states: WorkflowStateDto[];
    transitions: WorkflowTransitionDto[];
}
