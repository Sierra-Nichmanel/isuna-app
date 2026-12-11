
IF DB_ID(N'BUDGIT_DB') IS NULL
BEGIN
    CREATE DATABASE BUDGIT_DB;
END;
GO

USE BUDGIT_DB;
GO

/* =========================================
   1. USERS
========================================= */

CREATE TABLE dbo.AppUsers
(
    UserId UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT PK_AppUsers PRIMARY KEY
        DEFAULT NEWID(),

    FullName NVARCHAR(150) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    NormalizedEmail NVARCHAR(255) NOT NULL,
    PasswordHash NVARCHAR(MAX) NOT NULL,

    HouseholdStatus NVARCHAR(20) NOT NULL
        CONSTRAINT DF_AppUsers_Household DEFAULT 'Single',

    Gender NVARCHAR(20) NULL,

    IsActive BIT NOT NULL
        CONSTRAINT DF_AppUsers_IsActive DEFAULT 1,

    CreatedAt DATETIME2 NOT NULL
        CONSTRAINT DF_AppUsers_CreatedAt DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT UQ_AppUsers_Email UNIQUE (NormalizedEmail),

    CONSTRAINT CK_AppUsers_Household
        CHECK (HouseholdStatus IN ('Single', 'Married')),

    CONSTRAINT CK_AppUsers_Gender
        CHECK (Gender IS NULL OR Gender IN ('Male', 'Female'))
);
GO

/* =========================================
   2. BUDGET CATEGORIES
========================================= */

CREATE TABLE dbo.Categories
(
    CategoryId NVARCHAR(50) NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,

    Name NVARCHAR(100) NOT NULL,
    Icon NVARCHAR(100) NOT NULL,
    Color NVARCHAR(30) NOT NULL,

    IsDefault BIT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1,

    SortOrder INT NOT NULL DEFAULT 0,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT PK_Categories
        PRIMARY KEY (CategoryId),

    CONSTRAINT FK_Categories_AppUsers
        FOREIGN KEY (UserId)
        REFERENCES dbo.AppUsers(UserId),

    CONSTRAINT UQ_Categories_User_Category
        UNIQUE (UserId, CategoryId)
);
GO

CREATE INDEX IX_Categories_UserId
ON dbo.Categories(UserId, IsActive);
GO

/* =========================================
   3. MONTHLY BUDGET PLANS
========================================= */

CREATE TABLE dbo.BudgetPlans
(
    BudgetPlanId UNIQUEIDENTIFIER NOT NULL
        PRIMARY KEY DEFAULT NEWID(),

    UserId UNIQUEIDENTIFIER NOT NULL,

    BudgetMonth CHAR(7) NOT NULL,

    TotalBudget DECIMAL(18,2) NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_BudgetPlans_AppUsers
        FOREIGN KEY (UserId)
        REFERENCES dbo.AppUsers(UserId),

    CONSTRAINT UQ_BudgetPlans_User_Month
        UNIQUE (UserId, BudgetMonth),

    CONSTRAINT CK_BudgetPlans_TotalBudget
        CHECK (TotalBudget >= 0),

    CONSTRAINT CK_BudgetPlans_Month
        CHECK (
            BudgetMonth LIKE '[0-9][0-9][0-9][0-9]-[0-1][0-9]'
            AND SUBSTRING(BudgetMonth, 6, 2) BETWEEN '01' AND '12'
        )
);
GO

/* =========================================
   4. CATEGORY BUDGET ALLOCATIONS
========================================= */

CREATE TABLE dbo.BudgetAllocations
(
    AllocationId UNIQUEIDENTIFIER NOT NULL
        PRIMARY KEY DEFAULT NEWID(),

    BudgetPlanId UNIQUEIDENTIFIER NOT NULL,
    CategoryId NVARCHAR(50) NOT NULL,

    AllocatedAmount DECIMAL(18,2) NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_BudgetAllocations_BudgetPlans
        FOREIGN KEY (BudgetPlanId)
        REFERENCES dbo.BudgetPlans(BudgetPlanId)
        ON DELETE CASCADE,

    CONSTRAINT FK_BudgetAllocations_Categories
        FOREIGN KEY (CategoryId)
        REFERENCES dbo.Categories(CategoryId),

    CONSTRAINT UQ_BudgetAllocations_Plan_Category
        UNIQUE (BudgetPlanId, CategoryId),

    CONSTRAINT CK_BudgetAllocations_Amount
        CHECK (AllocatedAmount >= 0)
);
GO

CREATE INDEX IX_BudgetAllocations_BudgetPlanId
ON dbo.BudgetAllocations(BudgetPlanId);
GO

/* =========================================
   5. TRANSACTIONS
========================================= */

CREATE TABLE dbo.Transactions
(
    TransactionId NVARCHAR(50) NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,

    CategoryId NVARCHAR(50) NULL,

    TransactionType NVARCHAR(10) NOT NULL,

    Amount DECIMAL(18,2) NOT NULL,

    TransactionDate DATE NOT NULL,

    Note NVARCHAR(500) NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT PK_Transactions
        PRIMARY KEY (TransactionId),

    CONSTRAINT FK_Transactions_AppUsers
        FOREIGN KEY (UserId)
        REFERENCES dbo.AppUsers(UserId),

    CONSTRAINT FK_Transactions_Categories
        FOREIGN KEY (CategoryId)
        REFERENCES dbo.Categories(CategoryId),

    CONSTRAINT CK_Transactions_Type
        CHECK (TransactionType IN ('income', 'expense')),

    CONSTRAINT CK_Transactions_Amount
        CHECK (Amount > 0),

    CONSTRAINT UQ_Transactions_User_Transaction
        UNIQUE (UserId, TransactionId)
);
GO

CREATE INDEX IX_Transactions_User_Date
ON dbo.Transactions(UserId, TransactionDate DESC);

CREATE INDEX IX_Transactions_User_Category
ON dbo.Transactions(UserId, CategoryId);
GO

/* =========================================
   6. USER SETTINGS
========================================= */

CREATE TABLE dbo.UserSettings
(
    UserId UNIQUEIDENTIFIER NOT NULL
        PRIMARY KEY,

    CurrencyCode NVARCHAR(3) NOT NULL DEFAULT 'NGN',

    NotificationsEnabled BIT NOT NULL DEFAULT 1,

    AIInsightsEnabled BIT NOT NULL DEFAULT 1,

    ThemePreference NVARCHAR(10) NOT NULL DEFAULT 'system',

    UpdatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    CONSTRAINT FK_UserSettings_AppUsers
        FOREIGN KEY (UserId)
        REFERENCES dbo.AppUsers(UserId),

    CONSTRAINT CK_UserSettings_Theme
        CHECK (ThemePreference IN ('system', 'light', 'dark'))
);
GO

/* =========================================
   7. REFRESH TOKENS
========================================= */

CREATE TABLE dbo.RefreshTokens
(
    RefreshTokenId UNIQUEIDENTIFIER NOT NULL
        PRIMARY KEY DEFAULT NEWID(),

    UserId UNIQUEIDENTIFIER NOT NULL,

    TokenHash NVARCHAR(500) NOT NULL,

    ExpiresAt DATETIME2 NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME(),

    RevokedAt DATETIME2 NULL,

    CONSTRAINT FK_RefreshTokens_AppUsers
        FOREIGN KEY (UserId)
        REFERENCES dbo.AppUsers(UserId)
);
GO

CREATE INDEX IX_RefreshTokens_UserId
ON dbo.RefreshTokens(UserId);

CREATE UNIQUE INDEX UX_RefreshTokens_TokenHash
ON dbo.RefreshTokens(TokenHash);
GO

PRINT 'BUDGIT_DB created successfully.';
GO
