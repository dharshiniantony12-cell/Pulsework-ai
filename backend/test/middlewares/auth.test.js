
import requireAuth from "../../src/middlewares/auth.js";
import {
    expect,
    test,
    describe,
    beforeEach,
    jest
} from "@jest/globals";

describe("Authentication Middleware", () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {
            headers: {
                authorization: null
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        next = jest.fn();
    });

    test("Authorization header is missing", () => {
        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Authorization header is empty", () => {
        req.headers.authorization = "";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

});