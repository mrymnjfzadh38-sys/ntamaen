"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LetterPriority = exports.LetterStatus = exports.PayrollStatus = exports.ContractStatus = exports.TaskStatus = exports.RequestStatus = void 0;
var RequestStatus;
(function (RequestStatus) {
    RequestStatus["InProgress"] = "\u062F\u0631 \u062D\u0627\u0644 \u0628\u0631\u0631\u0633\u06CC";
    RequestStatus["Pending"] = "\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0627\u06CC\u06CC\u062F";
    RequestStatus["Rejected"] = "\u0631\u062F \u0634\u062F\u0647";
    RequestStatus["Completed"] = "\u062A\u0627\u06CC\u06CC\u062F \u0646\u0647\u0627\u06CC\u06CC";
})(RequestStatus || (exports.RequestStatus = RequestStatus = {}));
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["Completed"] = "\u062A\u06A9\u0645\u06CC\u0644 \u0634\u062F\u0647";
    TaskStatus["InProgress"] = "\u062F\u0631 \u062D\u0627\u0644 \u0627\u0646\u062C\u0627\u0645";
    TaskStatus["NotStarted"] = "\u0634\u0631\u0648\u0639 \u0646\u0634\u062F\u0647";
    TaskStatus["Blocked"] = "\u0645\u0633\u062F\u0648\u062F \u0634\u062F\u0647";
})(TaskStatus || (exports.TaskStatus = TaskStatus = {}));
var ContractStatus;
(function (ContractStatus) {
    ContractStatus["Active"] = "\u0641\u0639\u0627\u0644";
    ContractStatus["Pending"] = "\u062F\u0631 \u062F\u0633\u062A \u0628\u0631\u0631\u0633\u06CC";
    ContractStatus["Archived"] = "\u0622\u0631\u0634\u06CC\u0648 \u0634\u062F\u0647";
})(ContractStatus || (exports.ContractStatus = ContractStatus = {}));
var PayrollStatus;
(function (PayrollStatus) {
    PayrollStatus["Draft"] = "\u067E\u06CC\u0634\u200C\u0646\u0648\u06CC\u0633";
    PayrollStatus["Paid"] = "\u067E\u0631\u062F\u0627\u062E\u062A \u0634\u062F\u0647";
    PayrollStatus["Canceled"] = "\u0644\u063A\u0648 \u0634\u062F\u0647";
})(PayrollStatus || (exports.PayrollStatus = PayrollStatus = {}));
// --- Automation Module Types ---
var LetterStatus;
(function (LetterStatus) {
    LetterStatus["Read"] = "\u062E\u0648\u0627\u0646\u062F\u0647 \u0634\u062F\u0647";
    LetterStatus["Unread"] = "\u062E\u0648\u0627\u0646\u062F\u0647 \u0646\u0634\u062F\u0647";
})(LetterStatus || (exports.LetterStatus = LetterStatus = {}));
var LetterPriority;
(function (LetterPriority) {
    LetterPriority["Normal"] = "\u0639\u0627\u062F\u06CC";
    LetterPriority["Confidential"] = "\u0645\u062D\u0631\u0645\u0627\u0646\u0647";
    LetterPriority["Urgent"] = "\u0641\u0648\u0631\u06CC";
})(LetterPriority || (exports.LetterPriority = LetterPriority = {}));
// End of types.ts file from folder 50
