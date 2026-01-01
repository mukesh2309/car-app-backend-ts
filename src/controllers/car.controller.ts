import { Request, Response } from 'express';
import * as carService from '@/services/car.service';
import { ResponseService, type ApiResponse } from "@/services/response.service";


export const getAllCars = async (req: Request, res: Response): Promise<Response> => {
  try {
    const cars = await carService.getAllCarsService();
    return ResponseService.success(res, 'car.listFetched', cars);
  } catch (error) {
    console.error('❌ Error:', error);
    return ResponseService.error(
      res,
      'car.failedToFetchCars',
      error instanceof Error && error.message.includes('not found') ? 404 : 500,
      error instanceof Error ? error.message : undefined
    );
  }
};

export const addCarAvailability = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { carId, startDate, endDate } = req.body;
    const availability = await carService.addCarAvailabilityService({
      carId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });
    return ResponseService.success(res, 'car.availabilityAdded', availability);
  } catch (error) {
    console.error('❌ Error:', error);
    const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
    return ResponseService.error(
      res,
      'car.failedToAddAvailability',
      statusCode,
      error instanceof Error ? error.message : undefined
    );
  }
};

export const addCar = async (req: Request, res: Response): Promise<Response> => {
  const data = req.body;
  try {
    const car = await carService.addCarAvailabilityService(data);
    return ResponseService.success(res, 'car.added', car, 201);
  } catch (error) {
    console.error('❌ Error:', error);
    const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 400;
    return ResponseService.error(
      res,
      error instanceof Error ? error.message : 'car.failedToAdd',
      statusCode,
      error
    );
  }
};

export const addBrand = async (req: Request, res: Response): Promise<Response> => {
  const { name } = req.body;
  if (!name) {
    return ResponseService.validationError(res, 'validation.name.required');
  }

  try {
    const brand = await carService.addBrandService({ name });
    return ResponseService.success(res, 'brand.added', brand, 201);
  } catch (error) {
    console.error('❌ Error:', error);
    const statusCode = error instanceof Error && error.message.includes('already exists') ? 409 : 400;
    return ResponseService.error(
      res,
      error instanceof Error ? error.message : 'brand.failedToAdd',
      statusCode,
      error
    );
  }
};

export const searchCars = async (req: Request, res: Response): Promise<Response> => {
  const { query } = req.query;
  if (!query) {
    return ResponseService.validationError(res, 'validation.query.required');
  }

  try {
    const payload = {
      query: query as string,
      limit: 10,
      skip: 0
    }
    const results = await carService.searchAllCars(payload);
    return ResponseService.success(res, 'car.searchResults', results);
  } catch (error) {
    console.error('❌ Error:', error);
    return ResponseService.error(
      res,
      'car.searchFailed',
      400,
      error
    );
  }
};
