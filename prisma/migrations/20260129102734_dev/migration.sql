-- CreateIndex
CREATE INDEX "ForgotPassword_otp_idx" ON "ForgotPassword"("otp");

-- CreateIndex
CREATE INDEX "ForgotPassword_expiry_idx" ON "ForgotPassword"("expiry");

-- CreateIndex
CREATE INDEX "ForgotPassword_userId_expiry_idx" ON "ForgotPassword"("userId", "expiry");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");
