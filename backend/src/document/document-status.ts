// 文档状态与流转规则
// kn_document-status
// 0 草稿
// 1 已发布
// 2 清除索引保留正文
// 3 待审核,审核过后才发布

export enum DocumentStatus{
    Draft = 0,
    Published = 1,
    Archived = 3,
    PendingReview = 4
}

