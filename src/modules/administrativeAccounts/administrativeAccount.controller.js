const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const administrativeAccountService = require("./administrativeAccount.service");

const createAccount = catchAsync(async (req, res) => {
  const account = await administrativeAccountService.createAccount(req.body, req.user);

  return new ApiResponse(201, account, "Administrative account created successfully").send(res);
});

const getAccounts = catchAsync(async (req, res) => {
  const { results, meta } = await administrativeAccountService.listAccounts(req.query);

  return new ApiResponse(200, results, "Administrative accounts retrieved successfully", meta).send(res);
});

const getAccount = catchAsync(async (req, res) => {
  const account = await administrativeAccountService.getAccountById(req.params.id);

  return new ApiResponse(200, account, "Administrative account retrieved successfully").send(res);
});

const updateAccount = catchAsync(async (req, res) => {
  const account = await administrativeAccountService.updateAccount(req.params.id, req.body, req.user);

  return new ApiResponse(200, account, "Administrative account updated successfully").send(res);
});

const deleteAccount = catchAsync(async (req, res) => {
  await administrativeAccountService.deleteAccount(req.params.id, req.user);

  return new ApiResponse(200, null, "Administrative account deleted successfully").send(res);
});

module.exports = { createAccount, getAccounts, getAccount, updateAccount, deleteAccount };
